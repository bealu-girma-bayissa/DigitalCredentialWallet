"""
Holder-specific views for National ID-based authentication
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from datetime import timedelta
from django.conf import settings

from ..serializers import MobileHolderRegistrationSerializer
from ..serializers import HolderIdentitySerializer
from ..services import IdentityService
from ..services.nid_integration import NationalIDServiceError


@api_view(['POST'])
@permission_classes([AllowAny])
def request_otp_view(request):
    """
    Step 1: Request OTP for holder registration/recovery
    
    FLOW:
    1. Check if National ID exists locally
       - If YES: Return "Account exists" message (user will provide phone for recovery)
       - If NO: Call National ID Integration API
    2. Generate and send OTP
    3. Return masked phone number
    
    This endpoint handles both:
    - NEW REGISTRATION: National ID not found locally, calls integration
    - ACCOUNT RECOVERY: National ID found locally, prepares for recovery flow
    """
    national_id = request.data.get('national_id')
    
    if not national_id:
        return Response({"error": "national_id is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    # Normalize: strip dashes, spaces, and any non-digit characters
    # Mobile apps often format IDs as '587-302-914-653' while DB stores '587302914653'
    import re
    national_id = re.sub(r'[^\d]', '', str(national_id))
    
    if not national_id:
        return Response({"error": "national_id must contain digits"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        result = IdentityService().request_otp(national_id)
        
        # Check if account already exists
        from ..models import User
        existing_user = User.objects.filter(national_id=national_id).first()
        payload = {
            "status": "otp_sent",
            "masked_phone": result['masked_phone'],
            "account_exists": existing_user is not None,
            "message": "Account found. Please provide your phone number for verification." if existing_user else "OTP sent to your registered phone number.",
        }
        if settings.DEBUG:
            payload["otp_for_testing"] = result.get('otp_for_testing')
        return Response(payload)
    except NationalIDServiceError as e:
        return Response({
            "error": str(e),
            "error_code": "NID_SERVICE_ERROR"
        }, status=e.status_code)
    except ValueError as e:
        return Response({
            "error": str(e),
            "error_code": "VALIDATION_ERROR"
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_holder_view(request):
    """
    Step 2: Register holder with National ID + OTP (NO email/password)
    Returns complete user data for local storage
    
    Handles two flows:
    1. NEW REGISTRATION: Creates user, identity, wallet, DID
    2. RECOVERY: User already exists, validates phone number, creates new device wallet
    """
    serializer = MobileHolderRegistrationSerializer(data=request.data)
    if not serializer.is_valid():
        # Log validation errors for debugging
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Registration validation failed: {serializer.errors}")
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Normalize national_id: strip dashes, spaces and non-digit characters
        # (mobile sends '587-302-914-653'; OTPs stored with '587302914653')
        import re
        raw_national_id = serializer.validated_data['national_id']
        national_id_normalized = re.sub(r'[^\d]', '', str(raw_national_id))
        print(f"DEBUG: register_holder_view: raw={raw_national_id!r} normalized={national_id_normalized!r}")
        result = IdentityService().register_holder(
            national_id=national_id_normalized,
            otp=serializer.validated_data['otp'],
            device_id=serializer.validated_data['device_id'],
            device_public_key=serializer.validated_data['public_key'],
            phone_number=serializer.validated_data.get('phone_number')
        )
        
        user = result['user']
        wallet = result['wallet']
        identity = user.identity
        is_recovery = result.get('is_recovery', False)
        
        # Generate JWT tokens for immediate API access with practically permanent lifetime (10 years)
        refresh = RefreshToken.for_user(user)
        refresh.set_exp(lifetime=timedelta(days=3650))
        access_token = refresh.access_token
        access_token.set_exp(lifetime=timedelta(days=3650))
        
        # Return COMPLETE data for local storage
        response_data = {
            "success": True,
            "message": "Account recovered successfully" if is_recovery else "Holder registered successfully",
            "is_recovery": is_recovery,
            "user": {
                "id": str(user.id),
                "national_id": user.national_id,
                "phone_number": user.phone_number,
                "username": user.username,
                "role": user.role,
                "national_id_verified": user.national_id_verified,
                "created_at": user.created_at.isoformat()
            },
            "identity": {
                "id": str(identity.id),
                "full_name": identity.full_name,
                "dob": identity.dob if isinstance(identity.dob, str) else (identity.dob.isoformat() if identity.dob else None),
                "gender": identity.gender,
                "address": identity.address,
                "photo": identity.photo,
                "ekyc_timestamp": identity.ekyc_timestamp.isoformat() if hasattr(identity.ekyc_timestamp, 'isoformat') else identity.ekyc_timestamp
            },
            "wallet": {
                "id": str(wallet.id),
                "name": wallet.wallet_name,
                "device_id": wallet.device_id,
                "created_at": wallet.created_at.isoformat()
            },
            "did": result['did'],
            "sync_token": result['sync_token'],
            "tokens": {
                "refresh": str(refresh),
                "access": str(access_token)
            }
        }
        
        status_code = status.HTTP_200_OK if is_recovery else status.HTTP_201_CREATED
        return Response(response_data, status=status_code)
        
    except ValueError as e:
        # Log the error for debugging
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Registration failed: {str(e)}")
        
        error_msg = str(e)
        
        # Handle specific error cases
        if "error_national_id_exists_ask_phone" in error_msg:
            return Response({
                "error": "Account already exists",
                "error_code": "ACCOUNT_EXISTS_NEED_PHONE",
                "message": "This National ID is already registered. Please provide your phone number for verification."
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if "error_phone_mismatch_possible_fraud" in error_msg:
            return Response({
                "error": "Phone number mismatch",
                "error_code": "PHONE_MISMATCH",
                "message": "The phone number provided does not match our records. This may indicate a fraud attempt."
            }, status=status.HTTP_403_FORBIDDEN)
        
        return Response({"error": error_msg}, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        # Log unexpected errors
        import logging
        logger = logging.getLogger(__name__)
        logger.exception(f"Unexpected registration error: {str(e)}")
        return Response({"error": "Registration failed. Please try again."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



@api_view(['POST'])
@permission_classes([AllowAny])
def register_web_holder_view(request):
    """
    Web Registration: Register using NID + OTP, and establish login credentials.
    Supports recovery / password reset (if missing account or resetting Web access) via NID+Phone match.
    Returns standard access/refresh tokens.
    """
    from ..serializers import WebHolderRegistrationSerializer
    serializer = WebHolderRegistrationSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        result = IdentityService().register_web_holder(
            national_id=serializer.validated_data['national_id'],
            otp=serializer.validated_data['otp'],
            email=serializer.validated_data['email'],
            password=serializer.validated_data['password'],
            phone_number=serializer.validated_data.get('phone_number'),
            username=serializer.validated_data.get('username')
        )
        
        user = result['user']
        wallet = result['wallet']
        identity = user.identity
        is_recovery = result.get('is_recovery', False)
        
        # Standard Token
        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token
        
        return Response({
            "success": True,
            "message": "Web Holder recovered successfully" if is_recovery else "Web Holder registered successfully",
            "is_recovery": is_recovery,
            "user": {
                "id": str(user.id),
                "national_id": user.national_id,
                "email": user.email,
                "phone_number": user.phone_number,
                "username": user.username,
                "role": user.role,
                "national_id_verified": user.national_id_verified
            },
            "identity": {
                "id": str(identity.id),
                "fayda_sub": identity.fayda_sub,
                "full_name": identity.full_name,
                "dob": identity.dob if isinstance(identity.dob, str) else (identity.dob.isoformat() if identity.dob else None),
                "gender": identity.gender,
                "address": identity.address,
                "photo": identity.photo,
                "ekyc_timestamp": identity.ekyc_timestamp.isoformat() if hasattr(identity.ekyc_timestamp, 'isoformat') else identity.ekyc_timestamp
            },
            "tokens": {
                "refresh": str(refresh),
                "access": str(access_token)
            }
        }, status=status.HTTP_200_OK if is_recovery else status.HTTP_201_CREATED)
        
    except ValueError as e:
        error_msg = str(e)
        if "error_national_id_exists_ask_phone" in error_msg:
            return Response({
                "error": "Account already exists",
                "error_code": "ACCOUNT_EXISTS_NEED_PHONE",
                "message": "This National ID is already registered. Please provide your phone number for verification."
            }, status=status.HTTP_400_BAD_REQUEST)
            
        if "error_phone_mismatch_possible_fraud" in error_msg:
            return Response({
                "error": "Phone number mismatch",
                "error_code": "PHONE_MISMATCH",
                "message": "The phone number provided does not match our records."
            }, status=status.HTTP_403_FORBIDDEN)
            
        return Response({"error": error_msg}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({"error": "Registration failed"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def sync_data_view(request):
    """
    Sync endpoint for offline-first mobile app
    Accepts: sync_token, last_sync_timestamp, offline_actions
    Returns: processed actions, conflicts, complete profile updates
    
    Security: sync_token ensures holder can only access their own data
    """
    sync_token = request.data.get('sync_token')
    last_sync_timestamp = request.data.get('last_sync_timestamp')
    offline_actions = request.data.get('offline_actions', [])
    
    if not sync_token:
        return Response({"error": "sync_token is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        result = IdentityService().sync_data(sync_token, last_sync_timestamp, offline_actions)
        
        # Get the user from sync token (ensures data isolation)
        import hashlib
        from ..models import User
        token_hash = hashlib.sha256(sync_token.encode()).hexdigest()
        user = User.objects.get(sync_token=token_hash, role='holder')
        
        # Issue fresh permanent JWT tokens during sync
        refresh = RefreshToken.for_user(user)
        refresh.set_exp(lifetime=timedelta(days=3650))
        access_token = refresh.access_token
        access_token.set_exp(lifetime=timedelta(days=3650))
        
        result['tokens'] = {
            "refresh": str(refresh),
            "access": str(access_token)
        }
        
        # Add complete user data if profile was updated
        if result['updates'].get('profile_updated'):
            # Return complete identity data (only for this user)
            result['updates']['identity'] = {
                "id": str(user.identity.id),
                "full_name": user.identity.full_name,
                "dob": user.identity.dob if isinstance(user.identity.dob, str) else (user.identity.dob.isoformat() if user.identity.dob else None),
                "gender": user.identity.gender,
                "address": user.identity.address,
                "photo": user.identity.photo,
                "ekyc_timestamp": user.identity.ekyc_timestamp.isoformat() if hasattr(user.identity.ekyc_timestamp, 'isoformat') else user.identity.ekyc_timestamp
            }
        
        return Response(result)
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def device_auth_view(request):
    """
    Authenticate using device proof-of-possession
    Alternative to DID challenge-response
    """
    device_id = request.data.get('device_id')
    challenge = request.data.get('challenge')
    signature = request.data.get('signature')
    
    if not all([device_id, challenge, signature]):
        return Response(
            {"error": "device_id, challenge, and signature are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        result = IdentityService().authenticate_with_device(device_id, challenge, signature)
        user = result['user']
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        # Get identity data
        identity_data = None
        try:
            if hasattr(user, 'identity') and user.identity:
                identity = user.identity
                identity_data = {
                    "id": str(identity.id),
                    "fayda_sub": identity.fayda_sub,
                    "full_name": identity.full_name,
                    "dob": identity.dob.isoformat() if identity.dob else None,
                    "gender": identity.gender,
                    "address": identity.address,
                    "photo": identity.photo,
                    "ekyc_timestamp": identity.ekyc_timestamp.isoformat() if identity.ekyc_timestamp else None
                }
        except Exception:
            pass
        
        return Response({
            "success": True,
            "user": {
                "id": str(user.id),
                "national_id": user.national_id,
                "phone_number": user.phone_number,
                "name": user.identity.full_name if hasattr(user, 'identity') else user.username,
                "role": user.role,
                "identity": identity_data
            },
            "sync_token": result['sync_token'],
            "tokens": {
                "refresh": str(refresh),
                "access": str(refresh.access_token)
            }
        })
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def check_registration_status_view(request):
    """
    Check if a National ID is already registered
    Useful for debugging and user feedback
    """
    national_id = request.data.get('national_id')
    
    if not national_id:
        return Response({"error": "national_id is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    from ..models import User
    
    user = User.objects.filter(national_id=national_id).first()
    
    if user:
        return Response({
            "registered": True,
            "user_id": str(user.id),
            "username": user.username,
            "created_at": user.created_at.isoformat()
        })
    else:
        return Response({
            "registered": False,
            "message": "National ID not registered"
        })


@api_view(['POST'])
def request_credential_view(request):
    """
    Request a credential from an issuer (requires authentication)
    Only works when online
    """
    from rest_framework.permissions import IsAuthenticated
    
    issuer_did = request.data.get('issuer_did')
    credential_type = request.data.get('credential_type')
    
    if not issuer_did or not credential_type:
        return Response(
            {"error": "issuer_did and credential_type are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Get user's DID
        from ..models import DID
        user_wallet = request.user.wallets.first()
        user_did = user_wallet.dids.filter(is_primary=True).first()
        
        if not user_did:
            return Response(
                {"error": "User DID not found"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create credential request
        request_data = {
            "holder_did": user_did.did,
            "issuer_did": issuer_did,
            "credential_type": credential_type,
            "requested_at": __import__('django.utils.timezone', fromlist=['now']).now().isoformat()
        }
        
        return Response({
            "success": True,
            "message": "Credential request sent to issuer",
            "request": request_data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_holder_profile_view(request):
    """
    Get holder's complete profile information
    Returns: User data, Identity (National ID info), Wallet, DID
    
    Security: Only authenticated holder can access their own profile
    """
    user = request.user
    
    # Only holders can access this endpoint
    if user.role != 'holder':
        return Response(
            {"error": "Only holders can access this endpoint"},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Get identity profile
        identity = user.identity
        
        # Get wallet and DID
        wallet = user.wallets.filter(is_active=True).first()
        primary_did = None
        if wallet:
            did_obj = wallet.dids.filter(is_primary=True).first()
            if did_obj:
                primary_did = did_obj.did
        
        # Return complete profile
        return Response({
            "user": {
                "id": str(user.id),
                "national_id": user.national_id,
                "phone_number": user.phone_number,
                "username": user.username,
                "role": user.role,
                "national_id_verified": user.national_id_verified,
                "created_at": user.created_at.isoformat(),
                "last_sync_at": user.last_sync_at.isoformat() if user.last_sync_at else None
            },
            "identity": {
                **HolderIdentitySerializer(identity).data,
            },
            "wallet": {
                "id": str(wallet.id) if wallet else None,
                "name": wallet.wallet_name if wallet else None,
                "device_id": wallet.device_id if wallet else None,
                "created_at": wallet.created_at.isoformat() if wallet else None
            },
            "did": primary_did
        })
        
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.exception(f"Failed to get holder profile: {str(e)}")
        return Response(
            {"error": "Failed to retrieve profile"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def share_credential_view(request):
    """
    Share a credential with a verifier (requires authentication)
    Only works when online
    """
    credential_id = request.data.get('credential_id')
    verifier_did = request.data.get('verifier_did')
    
    if not credential_id or not verifier_did:
        return Response(
            {"error": "credential_id and verifier_did are required"},
            status=status.HTTP_400_BAD_REQUEST
        )