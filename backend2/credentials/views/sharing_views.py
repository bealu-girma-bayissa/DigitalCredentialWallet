"""
Public API views for credential sharing.
These views allow unauthenticated access to shared credentials.
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from urllib.parse import urlparse, parse_qs

from ..models import Credential
from ..services.sharing_service import CredentialSharingService


def _extract_share_token_from_qr_data(qr_data: str) -> str | None:
    """Extract and validate a share token from either raw token or URL QR data."""
    if not isinstance(qr_data, str):
        return None

    raw = qr_data.strip()
    if not raw:
        return None

    if CredentialSharingService.is_valid_share_token(raw):
        return raw

    try:
        parsed = urlparse(raw)
    except Exception:
        return None

    query_params = parse_qs(parsed.query or "")
    for key in ("share_token", "token"):
        values = query_params.get(key)
        if values:
            candidate = values[0].strip()
            if CredentialSharingService.is_valid_share_token(candidate):
                return candidate

    segments = [segment for segment in (parsed.path or "").split("/") if segment]
    if "share" in segments:
        idx = segments.index("share")
        if idx + 1 < len(segments):
            candidate = segments[idx + 1].strip()
            if CredentialSharingService.is_valid_share_token(candidate):
                return candidate

    return None


@api_view(['GET'])
@permission_classes([AllowAny])
def get_shared_credential(request, share_token):
    """
    Get a shared credential by token (public endpoint).
    
    Args:
        share_token: The credential share token
        
    Returns:
        Credential data with verification status
    """
    credential = CredentialSharingService.get_shared_credential(share_token)
    
    if not credential:
        return Response(
            {'error': 'Credential not found or no longer shared'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Get the share URL
    share_url = request.build_absolute_uri(f'/credentials/share/{share_token}/')
    
    # Get public credential data
    credential_data = CredentialSharingService.get_public_credential_data(
        credential,
        share_url
    )
    
    return Response(credential_data, status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def verify_shared_credential(request, share_token):
    """
    Verify a shared credential (public endpoint).
    
    Args:
        share_token: The credential share token
        
    Returns:
        Verification result
    """
    credential = CredentialSharingService.get_shared_credential(share_token)
    
    if not credential:
        return Response(
            {'error': 'Credential not found or no longer shared'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Verify the credential
    verification_result = CredentialSharingService.verify_shared_credential(credential)
    
    return Response(verification_result, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_shared_credential_qr(request, share_token):
    """
    Get QR code for a shared credential (public endpoint).
    
    Args:
        share_token: The credential share token
        
    Returns:
        QR code as base64-encoded PNG
    """
    credential = CredentialSharingService.get_shared_credential(share_token)
    
    if not credential:
        return Response(
            {'error': 'Credential not found or no longer shared'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Get the share URL
    share_url = request.build_absolute_uri(f'/credentials/share/{share_token}/')
    
    # Generate QR code
    qr_code = CredentialSharingService.generate_qr_code(credential, share_url)
    
    return Response(
        {'qr_code': qr_code},
        status=status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def scan_credential_qr(request):
    """
    Scan a credential QR code (public endpoint).
    
    Expected POST data:
    {
        "qr_data": "https://credentials.example.com/share/token123"
    }
    
    Returns:
        Credential data with verification status
    """
    qr_data = request.data.get('qr_data')
    
    if not qr_data:
        return Response(
            {'error': 'qr_data is required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    share_token = _extract_share_token_from_qr_data(qr_data)
    if not share_token:
        return Response(
            {'error': 'Invalid QR code format'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Get the credential
    credential = CredentialSharingService.get_shared_credential(share_token)
    
    if not credential:
        return Response(
            {'error': 'Credential not found or no longer shared'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Get the share URL
    share_url = request.build_absolute_uri(f'/credentials/share/{share_token}/')
    
    # Get public credential data
    credential_data = CredentialSharingService.get_public_credential_data(
        credential,
        share_url
    )
    
    # Add verification result
    verification_result = CredentialSharingService.verify_shared_credential(credential)
    credential_data['verification'] = verification_result
    
    return Response(credential_data, status=status.HTTP_200_OK)
