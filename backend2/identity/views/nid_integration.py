import json

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from ..services.nid_integration import (
    NationalIDService,
    NationalIDServiceError,
    NIDCheckFINSerializer,
    NIDVerifyOTPSerializer,
)

def _extract_nid_payload(request):
    """Accept JSON, form data, or raw JSON bodies from manual API tools."""
    payload = {}
    raw_payload = None

    django_request = getattr(request, '_request', request)
    try:
        raw_body = django_request.body
    except Exception:
        raw_body = b''

    if raw_body:
        try:
            raw_payload = json.loads(raw_body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            raw_payload = None

    if isinstance(request.data, dict):
        payload.update(request.data)
    elif hasattr(request.data, 'dict'):
        payload.update(request.data.dict())

    if isinstance(raw_payload, dict):
        payload = {**raw_payload, **payload}

    if not payload.get('fin'):
        payload['fin'] = payload.get('FIN') or request.query_params.get('fin')

    if not payload.get('otp'):
        payload['otp'] = payload.get('OTP') or request.query_params.get('otp')

    return payload

@api_view(['POST'])
@permission_classes([AllowAny])
def nid_initiate_view(request):
    """Trigger the NID OTP for a citizen's FIN."""
    serializer = NIDCheckFINSerializer(data=_extract_nid_payload(request))
    serializer.is_valid(raise_exception=True)
    
    try:
        service = NationalIDService()
        result = service.check_fin(serializer.validated_data['fin'])
        from django.conf import settings as django_settings

        payload = {
            "status": "otp_sent",
            "masked_phone": result.get('phone', '****')[-4:].rjust(len(result.get('phone', '****')), '*'),
        }
        if django_settings.DEBUG:
            payload["otp_for_testing"] = result.get("otp_for_testing")
        return Response(payload)
    except NationalIDServiceError as e:
        return Response({"error": str(e)}, status=e.status_code)
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def nid_verify_otp_view(request):
    """Temporary standalone OTP verification if needed."""
    serializer = NIDVerifyOTPSerializer(data=_extract_nid_payload(request))
    serializer.is_valid(raise_exception=True)
    
    try:
        service = NationalIDService()
        is_valid = service.verify_otp(
            serializer.validated_data['fin'], 
            serializer.validated_data['otp']
        )
        return Response({"verified": is_valid})
    except NationalIDServiceError as e:
        return Response({"error": str(e)}, status=e.status_code)
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([AllowAny])
def nid_get_profile_view(request):
    """Fetch the full verified profile data from NID registry for a citizen's FIN and auto-register locally if needed."""
    fin = request.query_params.get('fin', '').strip()
    if not fin:
        return Response({"error": "fin parameter is required"}, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        service = NationalIDService()
        data = service.get_profile(fin)
        if not data or not data.get('full_name'):
            return Response(
                {"error": f"Holder not found with this National ID in National ID registry"},
                status=status.HTTP_404_NOT_FOUND
            )
            
        # Pre-register the user if they don't exist locally!
        from ..models import User, HolderIdentity, Wallet, DID, DIDKey
        import hashlib
        import uuid
        from django.db import transaction
        
        fayda_sub = f"NID_{fin}"
        user = User.objects.filter(national_id=fin).first()
        if not user:
            unique_id = hashlib.sha256(f"{fayda_sub}_manual".encode()).hexdigest()[:12]
            with transaction.atomic():
                user = User.objects.create(
                    email=f"holder_{unique_id}@mobile.local",
                    username=f"holder_{unique_id}",
                    national_id=fin,
                    phone_number=data.get('phone') or data.get('phone_number'),
                    role='holder',
                    national_id_verified=True,
                    is_active=True
                )
                user.set_unusable_password()
                user.save()
                
                HolderIdentity.objects.create(
                    user=user,
                    fayda_sub=fayda_sub,
                    full_name=data.get('full_name'),
                    dob=data.get('dob'),
                    gender=data.get('gender'),
                    address=data.get('address'),
                    photo=data.get('photo', 'FACE_FETCHED_FROM_NID')
                )
                
                # Wallet & DID
                wallet = Wallet.objects.create(
                    user=user,
                    wallet_name=f"{data.get('full_name', 'User')}'s Wallet",
                    device_id="default_device",
                )
                
                from common.crypto_utils import generate_did, generate_key_pair, encrypt_private_key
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
                    key_id=str(uuid.uuid4()),
                )
                
        # Return the flat-mapped data so the frontend can populate it perfectly!
        response_data = {
            "status": "success",
            "fin": fin,
            "national_id": fin,
            "full_name": data.get('full_name'),
            "dob": data.get('dob'),
            "gender": data.get('gender'),
            "address": data.get('address'),
            "phone": data.get('phone') or data.get('phone_number'),
            "phone_number": data.get('phone') or data.get('phone_number'),
            "photo": data.get('photo', 'FACE_FETCHED_FROM_NID'),
            "nationality": data.get('nationality', 'Ethiopian'),
            "identity": {
                "fayda_sub": fayda_sub,
                "full_name": data.get('full_name'),
                "dob": data.get('dob'),
                "gender": data.get('gender'),
                "address": data.get('address'),
                "photo": data.get('photo', 'FACE_FETCHED_FROM_NID'),
            }
        }
        return Response(response_data)
    except NationalIDServiceError as e:
        return Response({"error": str(e)}, status=e.status_code)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
