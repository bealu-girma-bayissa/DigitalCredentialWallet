"""
Holder-specific services for National ID-based authentication
Handles OTP, registration, and credential issuance
"""
from __future__ import annotations
import secrets
import hashlib
import json
from datetime import timedelta
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.core.cache import cache
from django.conf import settings
import uuid as _uuid

from common.crypto_utils import generate_did, generate_key_pair, encrypt_private_key
from ..models import User, HolderIdentity, Wallet, DID, DIDKey, OTPCode, DeviceRegistration
from .nid_integration import NationalIDService


class HolderService:
    """Service for holder registration and authentication"""

    def _get_full_profile(self, nid_service, national_id):
        """Fetch full profile, preferring cache and falling back to NID profile endpoint."""
        cached_profile = cache.get(f"nid_profile_{national_id}")
        if cached_profile and isinstance(cached_profile, dict) and cached_profile.get('full_name'):
            return cached_profile

        profile_data = nid_service.get_profile(national_id)
        cache.set(f"nid_profile_{national_id}", profile_data, timeout=600)
        return profile_data

    def _refresh_identity_from_profile(self, *, user, identity, profile_data):
        """Update holder identity fields from NID profile when data exists."""
        if profile_data.get('phone') and user.phone_number != profile_data.get('phone'):
            user.phone_number = profile_data.get('phone')
            user.save(update_fields=['phone_number', 'updated_at'])

        updated_fields = []
        if profile_data.get('full_name') and identity.full_name != profile_data.get('full_name'):
            identity.full_name = profile_data.get('full_name')
            updated_fields.append('full_name')
        if profile_data.get('dob') and identity.dob != profile_data.get('dob'):
            identity.dob = profile_data.get('dob')
            updated_fields.append('dob')
        if profile_data.get('gender') and identity.gender != profile_data.get('gender'):
            identity.gender = profile_data.get('gender')
            updated_fields.append('gender')
        if profile_data.get('address') and identity.address != profile_data.get('address'):
            identity.address = profile_data.get('address')
            updated_fields.append('address')
        if profile_data.get('photo') and identity.photo != profile_data.get('photo'):
            identity.photo = profile_data.get('photo')
            updated_fields.append('photo')

        if updated_fields:
            identity.save(update_fields=updated_fields + ['updated_at'])
    
    def request_otp(self, national_id):
        """
        Step 1: Request OTP for holder registration
        - Checks local database first, then validates with NID service
        - Saves basic user info if not exists
        - Generates 6-digit OTP
        - Sends OTP via SMS to registered phone
        """
        # Normalize: strip dashes, spaces and any non-digit characters
        # (mobile apps often format NID as '587-302-914-653')
        import re
        national_id = re.sub(r'[^\d]', '', str(national_id))
        
        # Check in local system database first
        user = User.objects.filter(national_id=national_id).first()
        
        if user:
            phone_number = user.phone_number

            # If a local holder already exists, refresh any placeholder identity fields
            # from the authoritative NID profile before returning the OTP response.
            try:
                if hasattr(user, 'identity') and user.identity:
                    profile_data = self._get_full_profile(NationalIDService(), national_id)
                    self._refresh_identity_from_profile(
                        user=user,
                        identity=user.identity,
                        profile_data=profile_data,
                    )
                    if profile_data.get('phone'):
                        phone_number = profile_data.get('phone')
            except Exception:
                pass
        else:
            # Validate with National ID service
            nid_service = NationalIDService()
            profile = nid_service.check_fin(national_id)

            # Pull full profile so local identity is created with real data.
            try:
                full_profile = nid_service.get_profile(national_id)
                if isinstance(full_profile, dict) and full_profile.get('full_name'):
                    profile = full_profile
            except Exception:
                # If full profile fetch fails, continue with available check_fin data.
                pass
            
            # Cache the full NID profile for later registration (avoid extra external call)
            cache.set(f"nid_profile_{national_id}", profile, timeout=600)  # 10 minutes
            
            phone_number = profile.get('phone', '')
            
            # DO NOT create user here. User should only be created in register_holder() 
            # after OTP verification. Creating it here causes request_otp_view to 
            # report account_exists=True, breaking the new registration flow.
            # We just return the phone number for OTP delivery.
        
        # Generate 6-digit OTP
        otp_code = ''.join([str(secrets.randbelow(10)) for _ in range(6)])
        
        # Store OTP with 10-minute expiration
        expires_at = timezone.now() + timedelta(minutes=10)
        OTPCode.objects.create(
            national_id=national_id,
            phone_number=phone_number,
            code=otp_code,
            expires_at=expires_at
        )
        
        # In production: Send SMS via SMS gateway
        # send_sms(phone_number, f"Your verification code is: {otp_code}")
        
        result = {
            'phone_number': phone_number,
            'masked_phone': f"{'*' * (len(phone_number) - 4)}{phone_number[-4:]}",
        }
        if settings.DEBUG:
            result['otp_for_testing'] = otp_code
        return result
    
    @transaction.atomic
    def register_holder(self, national_id, otp, device_id, device_public_key, phone_number=None):
        """
        Step 2: Register holder with National ID + OTP (NO email/password)
        
        CORRECT FLOW:
        1. Check if National ID exists locally
           - If YES: Recovery flow (verify phone number, send OTP)
           - If NO: Continue to step 2
        2. Verify OTP locally
        3. Fetch full profile from NID service
        4. Create user + identity + wallet + DID
        5. Register device
        6. Generate sync token
        """
        # Normalize: strip dashes, spaces and any non-digit characters
        import re
        national_id = re.sub(r'[^\d]', '', str(national_id))
        
        nid_service = NationalIDService()
        fayda_sub = f"NID_{national_id}"
        
        # STEP 1: Check if already registered locally
        existing_identity = HolderIdentity.objects.filter(fayda_sub=fayda_sub).first()
        
        if existing_identity:
            # RECOVERY FLOW: Account already exists
            # NO external NID service call needed - verify OTP locally only
            user = existing_identity.user

            # Refresh identity from authoritative NID profile to avoid placeholder values.
            try:
                profile_data = self._get_full_profile(nid_service, national_id)
                self._refresh_identity_from_profile(
                    user=user,
                    identity=existing_identity,
                    profile_data=profile_data,
                )
            except Exception:
                pass
            
            # Verify phone number matches (recovery verification)
            if not phone_number:
                raise ValueError("error_national_id_exists_ask_phone")
            
            if user.phone_number != phone_number:
                raise ValueError("error_phone_mismatch_possible_fraud")
            
            # Verify OTP locally only (no external NID service call)
            print(f"DEBUG RECOVERY: register_holder called for national_id: {national_id}, otp: {otp}, phone_number: {phone_number}")
            matching_otps = list(OTPCode.objects.filter(national_id=national_id))
            print(f"DEBUG RECOVERY: matching OTPCodes in DB: {[(o.code, o.expires_at, o.verified, o.is_valid()) for o in matching_otps]}")
            
            otp_record = OTPCode.objects.filter(
                national_id=national_id,
                code=otp,
                verified=False
            ).order_by('-created_at').first()
            
            if not otp_record or not otp_record.is_valid():
                raise ValueError("Invalid or expired OTP")
            
            # Mark OTP as verified
            otp_record.verified = True
            otp_record.save()
            
            # Mark national ID as verified (completing registration)
            user.national_id_verified = True
            user.save()
            
            # Reuse existing wallet/DID if they exist, or create new
            wallet = user.wallets.first()
            if not wallet:
                wallet, did_obj = self._create_wallet_with_did(user, {
                    'full_name': existing_identity.full_name
                })
            else:
                did_obj = wallet.dids.filter(is_primary=True).first()
                if not did_obj:
                    private_key, public_key = generate_key_pair()
                    did_string = generate_did(public_key_pem=public_key)
                    did_obj = DID.objects.filter(did=did_string).first()
                    if not did_obj:
                        did_obj = DID.objects.create(
                            wallet=wallet,
                            did=did_string,
                            method=DID.DID_KEY,
                            is_primary=True,
                        )
                        DIDKey.objects.create(
                            did=did_obj,
                            public_key=public_key,
                            private_key_encrypted=encrypt_private_key(private_key),
                            algorithm=DIDKey.ED25519,
                            key_id=str(_uuid.uuid4()),
                        )
            
            # Register/update device
            DeviceRegistration.objects.update_or_create(
                device_id=device_id,
                defaults={
                    'user': user,
                    'device_public_key': device_public_key,
                    'device_name': 'Mobile Device',
                    'is_active': True
                }
            )
            
            # Generate sync token
            sync_token = self._generate_sync_token(user)
            
            return {
                'user': user,
                'wallet': wallet,
                'did': did_obj.did if did_obj else None,
                'sync_token': sync_token,
                'is_recovery': True  # Flag to indicate recovery flow
            }
        
        # STEP 2: NEW REGISTRATION - Verify OTP locally
        print(f"DEBUG NEW REG: register_holder called for national_id: {national_id}, otp: {otp}")
        matching_otps = list(OTPCode.objects.filter(national_id=national_id))
        print(f"DEBUG NEW REG: matching OTPCodes in DB: {[(o.code, o.expires_at, o.verified, o.is_valid()) for o in matching_otps]}")
        
        otp_record = OTPCode.objects.filter(
            national_id=national_id,
            code=otp,
            verified=False
        ).order_by('-created_at').first()
        
        if not otp_record or not otp_record.is_valid():
            raise ValueError("Invalid or expired OTP")
        
        # Mark OTP as verified locally
        otp_record.verified = True
        otp_record.save()
        
        # STEP 3: Get full profile from cache if available, otherwise from NID service
        cached_profile = cache.get(f"nid_profile_{national_id}")
        if cached_profile and isinstance(cached_profile, dict) and 'full_name' in cached_profile:
            profile_data = cached_profile
        else:
            # Fetch from NID service (this may be needed for new FINs)
            try:
                profile_data = nid_service.get_profile(national_id)
                # Update cache for future use
                cache.set(f"nid_profile_{national_id}", profile_data, timeout=600)
            except Exception as e:
                raise ValueError(f"Failed to fetch profile from National ID service: {str(e)}")
        
        # Validate phone number if provided
        nid_phone = profile_data.get('phone', '')
        if phone_number and phone_number != nid_phone:
            raise ValueError("Provided phone number does not match National ID registry")
        
        # STEP 4: Create or update user (NO email/password)
        try:
            user = User.objects.get(national_id=national_id)
            # Update existing partial user
            user.phone_number = profile_data.get('phone')
            user.national_id_verified = True
            user.save()
        except User.DoesNotExist:
            user = User.objects.create(
                national_id=national_id,
                phone_number=profile_data.get('phone'),
                username=f"holder_{national_id}",
                role='holder',
                national_id_verified=True,
                is_active=True
            )
            user.set_unusable_password()  # No password authentication
            user.save()
        
        # Create identity profile (get_or_create handles race conditions)
        identity, created = HolderIdentity.objects.get_or_create(
            user=user,
            defaults={
                'fayda_sub': fayda_sub,
                'full_name': profile_data.get('full_name'),
                'dob': profile_data.get('dob'),
                'gender': profile_data.get('gender'),
                'address': profile_data.get('address'),
                'photo': profile_data.get('photo', 'FACE_FROM_NID')
            }
        )
        if not created:
            # Identity already exists (edge case: concurrent registration)
            # Ensure it's associated with this user (should be)
            if identity.user_id != user.id:
                raise ValueError("National ID conflict detected")
        
        # STEP 5: Create wallet and DID
        wallet, did = self._create_wallet_with_did(user, profile_data)
        
        # STEP 6: Register device
        DeviceRegistration.objects.update_or_create(
            device_id=device_id,
            defaults={
                'user': user,
                'device_public_key': device_public_key,
                'device_name': 'Mobile Device',
                'is_active': True
            }
        )
        
        # STEP 7: Generate sync token (long-lived authentication token)
        sync_token = self._generate_sync_token(user)
        
        # Initialize sync timestamp
        user.last_sync_at = timezone.now()
        user.save()
        
        # Cleanup cached profile after successful registration
        cache.delete(f"nid_profile_{national_id}")
        
        return {
            'user': user,
            'wallet': wallet,
            'did': did.did,
            'sync_token': sync_token,
            'is_recovery': False  # Flag to indicate new registration
        }
    



    @transaction.atomic
    def register_web_holder(self, national_id, otp, email, password, phone_number=None, username=None):
        """
        Web Registration: National ID + OTP -> Establish Login Credentials
        
        Flow:
        1. Check if National ID exists locally (HolderIdentity) -> recovery (verify phone, OTP local)
        2. If new: verify OTP locally, then fetch profile from NID service
        3. Create user with email/password, identity, wallet, DID
        """
        nid_service = NationalIDService()
        fayda_sub = f"NID_{national_id}"
        
        # Verify if email or username already exists (but belongs to a different account)
        if User.objects.filter(email=email).exists():
            # If the user already has this email on THEIR account, allow them to reset password.
            # But here we just reject if it exists on any account so they use "forgot password".
            # Wait, if they are setting up email for the first time, email shouldn't exist.
            user_with_email = User.objects.filter(email=email).first()
            if user_with_email.national_id != national_id:
                raise ValueError(f"User with email {email} already exists")
                
        if username and User.objects.filter(username=username).exists():
            user_with_username = User.objects.filter(username=username).first()
            if user_with_username.national_id != national_id:
                raise ValueError(f"User with username {username} already exists")
            
        existing_identity = HolderIdentity.objects.filter(fayda_sub=fayda_sub).first()
        
        # Scenario A: User exists locally (Recovery/Setup for Web)
        if existing_identity:
            user = existing_identity.user

            # Refresh identity from authoritative NID profile to avoid placeholder values.
            try:
                profile_data = self._get_full_profile(nid_service, national_id)
                self._refresh_identity_from_profile(
                    user=user,
                    identity=existing_identity,
                    profile_data=profile_data,
                )
            except Exception:
                pass
            
            # Verify phone number matches (recovery verification)
            if not phone_number:
                raise ValueError("error_national_id_exists_ask_phone")
            
            if user.phone_number != phone_number:
                raise ValueError("error_phone_mismatch_possible_fraud")
                
            # Verify OTP locally only (no external NID service call)
            otp_record = OTPCode.objects.filter(
                national_id=national_id,
                code=otp,
                verified=False
            ).order_by('-created_at').first()
            
            if not otp_record or not otp_record.is_valid():
                raise ValueError("Invalid or expired OTP")
                
            # Mark OTP as verified
            otp_record.verified = True
            otp_record.save()
            
            # Update user with web credentials and mark ID as verified
            user.email = email
            user.set_password(password)
            user.national_id_verified = True
            if username:
                user.username = username
            user.save()
            
             # Use an existing wallet or create a new one to return
            wallet = user.wallets.first()
            if not wallet:
                wallet, did = self._create_wallet_with_did(user, {'full_name': existing_identity.full_name})
                did_obj = did
            else:
                did_obj = wallet.dids.filter(is_primary=True).first()
                if not did_obj:
                    wallet, did = self._create_wallet_with_did(user, {'full_name': existing_identity.full_name})
                    did_obj = did
            
            return {
                'user': user,
                'wallet': wallet,
                'did': did_obj.did if did_obj else None,
                'is_recovery': True
            }

        # Scenario B: New Registration
        # Verify OTP locally
        otp_record = OTPCode.objects.filter(
            national_id=national_id,
            code=otp,
            verified=False
        ).order_by('-created_at').first()
        
        if not otp_record or not otp_record.is_valid():
            raise ValueError("Invalid or expired OTP")
        
        # Mark OTP as verified locally
        otp_record.verified = True
        otp_record.save()
        
        # Fetch full profile: try cache first, then external service
        cached_profile = cache.get(f"nid_profile_{national_id}")
        if cached_profile and isinstance(cached_profile, dict) and 'full_name' in cached_profile:
            profile_data = cached_profile
        else:
            try:
                profile_data = nid_service.get_profile(national_id)
                cache.set(f"nid_profile_{national_id}", profile_data, timeout=600)
            except Exception as e:
                raise ValueError(f"Failed to fetch profile: {str(e)}")
            
        # Validate phone number if provided
        nid_phone = profile_data.get('phone', '')
        if phone_number and phone_number != nid_phone:
            raise ValueError("Provided phone number does not match National ID registry")
            
        # Create or update user with Email/Password
        try:
            user = User.objects.get(national_id=national_id)
            # Update existing user with new credentials
            user.email = email
            user.username = username if username else user.username
            user.set_password(password)
            user.phone_number = profile_data.get('phone')
            user.national_id_verified = True
            user.save()
        except User.DoesNotExist:
            user = User.objects.create_user(
                email=email,
                username=username if username else f"holder_{national_id}",
                password=password,
                national_id=national_id,
                phone_number=profile_data.get('phone'),
                role='holder',
                national_id_verified=True
            )
        
        # Identity Profile (get_or_create handles race conditions)
        identity, created = HolderIdentity.objects.get_or_create(
            user=user,
            defaults={
                'fayda_sub': fayda_sub,
                'full_name': profile_data.get('full_name'),
                'dob': profile_data.get('dob'),
                'gender': profile_data.get('gender'),
                'address': profile_data.get('address'),
                'photo': profile_data.get('photo', 'FACE_FETCHED_FROM_NID')
            }
        )
        if not created and identity.user_id != user.id:
            raise ValueError("National ID conflict detected")
        
        # Create wallet and DID
        wallet, did = self._create_wallet_with_did(user, profile_data)
        
        # Cleanup cached profile after successful registration
        cache.delete(f"nid_profile_{national_id}")
        
        return {
            'user': user,
            'wallet': wallet,
            'did': did.did,
            'is_recovery': False
        }

    def _create_wallet_with_did(self, user, profile_data: dict):
        """
        Create a default wallet with a primary DID and keypair.
        This mirrors the logic in wallets.py WalletCreateView
        """
        wallet = Wallet.objects.create(
            user=user,
            wallet_name=f"{profile_data.get('full_name', user.username)}'s Wallet",
            device_id="default_device",
        )

        private_key, public_key = generate_key_pair()
        did_string = generate_did(public_key_pem=public_key)
        did = DID.objects.create(
            wallet=wallet,
            did=did_string,
            method=DID.DID_KEY,
            is_primary=True,
        )

        DIDKey.objects.create(
            did=did,
            public_key=public_key,
            private_key_encrypted=encrypt_private_key(private_key),
            algorithm=DIDKey.ED25519,
            key_id=str(_uuid.uuid4()),
        )

        return wallet, did
    
    def _generate_sync_token(self, user):
        """Generate long-lived sync token for offline-first app"""
        token = secrets.token_urlsafe(32)
        user.sync_token = hashlib.sha256(token.encode()).hexdigest()
        user.save()
        return token
