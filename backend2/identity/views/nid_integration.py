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
        print(f"NID Check Result: {result.get('otp_for_testing')}")  # Debug log for NID response
        return Response({
            "status": "otp_sent",
            "masked_phone": result.get('phone', '****')[-4:].rjust(len(result.get('phone', '****')), '*'),
            "otp_for_testing": result.get("otp_for_testing")
        })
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
