"""
Main identity service - coordinates other services
Handles issuer/verifier/admin operations and legacy holder registration
"""
from __future__ import annotations
import secrets
from django.db import IntegrityError, transaction
from django.core.cache import cache
import uuid as _uuid

from common.crypto_utils import (
    SignatureError,
    SignatureService,
    generate_did,
    generate_key_pair,
    encrypt_private_key,
)
from ..models import User, HolderIdentity, Wallet, DID, DIDKey
from .nid_integration import NationalIDService
from .holder_service import HolderService
from .device_service import DeviceService
from .sync_service import SyncService


class IdentityService:
    """Main identity service - delegates to specialized services"""
    
    def __init__(self):
        self.holder_service = HolderService()
        self.device_service = DeviceService()
        self.sync_service = SyncService()
    
    # --- HOLDER SERVICES (Delegate to HolderService) ---
    def request_otp(self, national_id):
        """Request OTP for holder registration"""
        return self.holder_service.request_otp(national_id)
    
    def register_holder(self, national_id, otp, device_id, device_public_key, phone_number=None):
        """Register holder with National ID + OTP"""
        return self.holder_service.register_holder(national_id, otp, device_id, device_public_key, phone_number)
    
    # --- DEVICE AUTHENTICATION (Delegate to DeviceService) ---


    def register_web_holder(self, national_id, otp, email, password, phone_number=None, username=None):
        """Register web holder with National ID + OTP and login credentials"""
        return self.holder_service.register_web_holder(national_id, otp, email, password, phone_number, username)

    def authenticate_with_device(self, device_id, challenge, signature):
        """Authenticate using device proof-of-possession"""
        return self.device_service.authenticate_with_device(device_id, challenge, signature)
    
    # --- SYNC (Delegate to SyncService) ---
    def sync_data(self, sync_token, last_sync_timestamp, offline_actions):
        """Sync data for offline-first mobile app"""
        return self.sync_service.sync_data(sync_token, last_sync_timestamp, offline_actions)
    
    # --- CREDENTIAL MANAGEMENT (Delegate to CredentialService) ---
    def check_credential_status(self, credential_id):
        """Check credential status"""
        return self.credential_service.check_credential_status(credential_id)
    
    def revoke_credential(self, credential_id, reason):
        """Revoke a credential"""
        return self.credential_service.revoke_credential(credential_id, reason)
    
    # --- LEGACY HOLDER REGISTRATION (For backward compatibility with web) ---
    @transaction.atomic
    def register_holder_legacy(self, email, password, username, ekyc_data: dict, fin=None, otp=None):
        """
        Legacy holder registration with email/password
        Kept for backward compatibility with web interface
        """
        if User.objects.filter(email=email).exists():
            raise ValueError(f"User with email {email} already exists")
        if username and User.objects.filter(username=username).exists():
            raise ValueError(f"User with username {username} already exists")

        # National ID Integration (required)
        if not fin or not otp:
            raise ValueError("National ID verification required: FIN and OTP are missing")
        ekyc_data = self._verify_with_national_id(fin, otp)
        fayda_sub = ekyc_data.get('fayda_sub', f"NID_{ekyc_data.get('fin')}")

        if HolderIdentity.objects.filter(fayda_sub=fayda_sub).exists():
            raise ValueError("This National ID is already registered to another account.")
        
        # Basic User Creation
        try:
            user = User.objects.create_user(
                email=email,
                username=username,
                password=password,
                national_id=ekyc_data.get('fin'),
                phone_number=ekyc_data.get('phone'),
                role='holder',
                national_id_verified=True
            )

            # Identity Profile Creation
            HolderIdentity.objects.create(
                user=user,
                fayda_sub=fayda_sub,
                full_name=ekyc_data.get('full_name'),
                dob=ekyc_data.get('dob'),
                gender=ekyc_data.get('gender'),
                address=ekyc_data.get('address'),
                photo=ekyc_data.get('photo', 'FACE_FETCHED_FROM_NID')
            )
        except IntegrityError as exc:
            if "holder_identity.fayda_sub" in str(exc):
                raise ValueError("This National ID is already registered to another account.") from exc
            if "identity_user.username" in str(exc) or "users.username" in str(exc):
                raise ValueError(f"User with username {username} already exists") from exc
            raise
        
        # Create Wallet and DID for the holder
        self._create_wallet_with_did(user, ekyc_data)
        
        return user
    
    def _create_wallet_with_did(self, user, ekyc_data: dict):
        """Create a default wallet with a primary DID and keypair."""
        wallet = Wallet.objects.create(
            user=user,
            wallet_name=f"{ekyc_data.get('full_name', user.email)}'s Wallet",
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

    def _verify_with_national_id(self, fin, otp):
        """Internal helper targeting the local NID service."""
        from ..models import OTPCode, HolderIdentity
        
        # 1. Verify OTP locally first
        otp_record = OTPCode.objects.filter(
            national_id=fin,
            code=otp,
            verified=False
        ).order_by('-created_at').first()
        
        if not otp_record or not otp_record.is_valid():
            raise ValueError("National ID verification failed: Invalid or expired OTP")
            
        # 2. Check if user already exists
        fayda_sub = f"NID_{fin}"
        existing_identity = HolderIdentity.objects.filter(fayda_sub=fayda_sub).first()
        
        if existing_identity:
            # Return local context, do NOT perform integration
            user = existing_identity.user
            otp_record.verified = True
            otp_record.save()
            return {
                'fayda_sub': fayda_sub,
                'full_name': existing_identity.full_name,
                'dob': existing_identity.dob,
                'gender': existing_identity.gender,
                'address': existing_identity.address,
                'photo': existing_identity.photo,
                'phone': user.phone_number,
                'fin': fin
            }

        # 3. New User: Try cache first, then fetch from integration
        nid_service = NationalIDService()
        cached_profile = cache.get(f"nid_profile_{fin}")
        if cached_profile and isinstance(cached_profile, dict) and 'full_name' in cached_profile:
            data = cached_profile
        else:
            data = nid_service.get_profile(fin)
            cache.set(f"nid_profile_{fin}", data, timeout=600)
        
        otp_record.verified = True
        otp_record.save()
            
        # Map NID fields to our HolderIdentity fields
        return {
            'fayda_sub': fayda_sub,
            'full_name': data['full_name'],
            'dob': data['dob'],
            'gender': data['gender'],
            'address': data['address'],
            'phone': data.get('phone'),
            'fin': data['fin']
        }

    # --- ISSUER / VERIFIER / ADMIN SERVICES ---
    @transaction.atomic
    def create_base_user(self, email, password, username):
        """
        Registers a base user who will later request a role.
        """
        if User.objects.filter(email=email).exists():
            raise ValueError(f"User with email {email} already exists")
        
        return User.objects.create_user(
            email=email,
            username=username,
            password=password,
            role='holder', # Default until approved
            national_id_verified=False
        )

    def change_password(self, user, old_password, new_password):
        if not user.check_password(old_password):
            raise ValueError("Incorrect old password")
        user.set_password(new_password)
        user.save()
        return True

    def request_password_reset(self, email):
        """Generates a code and saves it to cache for 10 minutes."""
        code = secrets.token_hex(3).upper() # 6 chars
        cache.set(f"password_reset_{email}", code, 600)
        # In real app: send_mail(code, email)
        return code

    def reset_password(self, email, code, new_password):
        """Verifies code and resets password."""
        saved_code = cache.get(f"password_reset_{email}")
        if not saved_code or saved_code != code:
            raise ValueError("Invalid or expired reset code.")
        
        user = User.objects.get(email=email)
        user.set_password(new_password)
        user.save()
        cache.delete(f"pwd_reset_{email}")
        return True

    # --- MOBILE HOLDER SERVICES (DID-based - kept for compatibility) ---
    @transaction.atomic
    def register_mobile_holder(self, fin, otp, device_id, public_key, phone_number=None):
        """
        Register a holder via mobile app without email/password.
        Mobile app manages credentials locally.
        If already registered locally, uses local profile. Otherwise fetches from NID.
        """
        fayda_sub = f"NID_{fin}"
        
        # 1. Verify OTP locally for everyone
        from ..models import OTPCode
        otp_record = OTPCode.objects.filter(
            national_id=fin,
            code=otp,
            verified=False
        ).order_by('-created_at').first()
        
        if not otp_record or not otp_record.is_valid():
            raise ValueError("Invalid or expired OTP")

        # 2. Check if already registered
        existing_identity = HolderIdentity.objects.filter(fayda_sub=fayda_sub).first()
        
        if existing_identity:
            if not phone_number:
                raise ValueError("error_national_id_exists_ask_phone")
            
            user = existing_identity.user
            if user.phone_number != phone_number:
                raise ValueError("Provided phone number does not match our records for this National ID.")
            
            otp_record.verified = True
            otp_record.save()
            
            # Mark national ID as verified
            user.national_id_verified = True
            user.save()
            
            ekyc_data = {
                'fayda_sub': fayda_sub,
                'full_name': existing_identity.full_name,
                'dob': existing_identity.dob,
                'gender': existing_identity.gender,
                'address': existing_identity.address,
                'photo': existing_identity.photo,
                'phone': user.phone_number,
                'fin': fin
            }
            
            wallet, did = self._create_mobile_wallet(user, ekyc_data, public_key)
            return user, did.did
            
        # 3. New User: Fetch profile (try cache first)
        cached_profile = cache.get(f"nid_profile_{fin}")
        if cached_profile and isinstance(cached_profile, dict) and 'full_name' in cached_profile:
            data = cached_profile
        else:
            nid_service = NationalIDService()
            data = nid_service.get_profile(fin)
            cache.set(f"nid_profile_{fin}", data, timeout=600)

        ekyc_data = {
            'fayda_sub': fayda_sub,
            'full_name': data['full_name'],
            'dob': data.get('dob'),
            'gender': data.get('gender'),
            'address': data.get('address'),
            'phone': data.get('phone'),
            'fin': data.get('fin', fin)
        }
        
        otp_record.verified = True
        otp_record.save()
        
        # Create user without email/password (mobile-managed identity)
        import hashlib
        unique_id = hashlib.sha256(f"{fayda_sub}_{device_id}".encode()).hexdigest()[:12]

        try:
            try:
                user = User.objects.get(national_id=fin)
                user.phone_number = ekyc_data.get('phone')
                user.email = f"holder_{unique_id}@mobile.local"
                user.username = f"holder_{unique_id}"
                user.national_id_verified = True
                user.save()
            except User.DoesNotExist:
                user = User.objects.create(
                    email=f"holder_{unique_id}@mobile.local",  # Placeholder email
                    username=f"holder_{unique_id}",
                    national_id=fin,
                    phone_number=ekyc_data.get('phone'),
                    role='holder',
                    national_id_verified=True,
                    is_active=True
                )
                user.set_unusable_password()
                user.save()

            # Create Identity Profile (get_or_create handles race conditions)
            identity, created = HolderIdentity.objects.get_or_create(
                user=user,
                defaults={
                    'fayda_sub': fayda_sub,
                    'full_name': ekyc_data.get('full_name'),
                    'dob': ekyc_data.get('dob'),
                    'gender': ekyc_data.get('gender'),
                    'address': ekyc_data.get('address'),
                    'photo': ekyc_data.get('photo', 'FACE_FETCHED_FROM_NID')
                }
            )
            if not created and identity.user_id != user.id:
                raise ValueError("National ID conflict detected")
        except IntegrityError as exc:
            if "holder_identity.fayda_sub" in str(exc):
                raise ValueError("This National ID is already registered.") from exc
            raise
        
        # Create Wallet with mobile's public key
        wallet, did = self._create_mobile_wallet(user, ekyc_data, public_key)

        # Cleanup cached profile after successful registration
        cache.delete(f"nid_profile_{fin}")

        return user, did.did

    def _create_mobile_wallet(self, user, ekyc_data, public_key):
        """Create wallet with mobile's public key"""
        wallet = Wallet.objects.create(
            user=user,
            wallet_name=f"{ekyc_data.get('full_name', 'User')}'s Mobile Wallet",
            device_id="mobile_device",
        )

        did_string = f"did:key:{public_key[:32]}"
        did = DID.objects.create(
            wallet=wallet,
            did=did_string,
            method=DID.DID_KEY,
            is_primary=True,
        )

        DIDKey.objects.create(
            did=did,
            public_key=public_key,
            private_key_encrypted="",  # Mobile keeps private key
            algorithm=DIDKey.ED25519,
            key_id=str(_uuid.uuid4()),
        )

        return wallet, did

    def generate_auth_challenge(self, did):
        """Generate a challenge for DID-based authentication"""
        try:
            did_obj = DID.objects.get(did=did)
        except DID.DoesNotExist:
            raise ValueError("DID not found")
        
        challenge = secrets.token_urlsafe(32)
        cache.set(f"did_challenge_{did}", challenge, 300)
        
        return challenge, did_obj.wallet.user

    def verify_did_signature(self, did, challenge, signature):
        """Verify the signature of the challenge signed by mobile's private key"""
        stored_challenge = cache.get(f"did_challenge_{did}")
        if not stored_challenge or stored_challenge != challenge:
            raise ValueError("Invalid or expired challenge")
        
        try:
            did_obj = DID.objects.get(did=did)
            did_key = did_obj.keys.filter(is_active=True).first()
            
            if not did_key:
                raise ValueError("No active key found for DID")
            
            # Verify signature using public key
            is_valid = self._verify_signature(
                public_key=did_key.public_key,
                message=challenge,
                signature=signature
            )
            
            if not is_valid:
                raise ValueError("Invalid signature")
            
            cache.delete(f"did_challenge_{did}")
            
            return did_obj.wallet.user
            
        except DID.DoesNotExist:
            raise ValueError("DID not found")

    def _verify_signature(self, public_key, message, signature):
        """
        Verify cryptographic signature.
        """
        try:
            return SignatureService.verify_detached_message(message, signature, public_key)
        except SignatureError:
            return False
