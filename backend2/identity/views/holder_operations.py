"""
Holder operations for online activities:
- Request credentials from issuers
- Share credentials with verifiers
- Manage credential requests
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone

from ..models import User


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def request_credential_view(request):
    """
    Request a credential from an issuer
    Holder sends credential request to issuer
    """
    issuer_did = request.data.get('issuer_did')
    credential_type = request.data.get('credential_type')
    
    if not issuer_did or not credential_type:
        return Response(
            {"error": "issuer_did and credential_type are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = request.user
    
    # Create credential request record
    from ..models import DID
    
    try:
        holder_did = DID.objects.filter(
            wallet__user=user,
            is_primary=True
        ).first()
        
        if not holder_did:
            return Response(
                {"error": "Holder DID not found"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # In production, this would create a CredentialRequest record
        # For now, return the request details
        request_data = {
            "id": f"req-{timezone.now().timestamp()}",
            "holder_did": holder_did.did,
            "issuer_did": issuer_did,
            "credential_type": credential_type,
            "requested_at": timezone.now().isoformat(),
            "status": "pending"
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


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def share_credential_view(request):
    """
    Share a credential with a verifier
    Holder creates a verifiable presentation and sends to verifier
    """
    credential_id = request.data.get('credential_id')
    verifier_did = request.data.get('verifier_did')
    
    if not credential_id or not verifier_did:
        return Response(
            {"error": "credential_id and verifier_did are required"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = request.user
    
    try:
        # Get holder's DID
        from ..models import DID
        holder_did = DID.objects.filter(
            wallet__user=user,
            is_primary=True
        ).first()
        
        if not holder_did:
            return Response(
                {"error": "Holder DID not found"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # In production, this would:
        # 1. Fetch credential from database
        # 2. Create verifiable presentation
        # 3. Sign with holder's private key
        # 4. Send to verifier
        
        presentation = {
            "id": f"pres-{timezone.now().timestamp()}",
            "holder": holder_did.did,
            "verifier": verifier_did,
            "credential_id": credential_id,
            "shared_at": timezone.now().isoformat(),
            "status": "shared"
        }
        
        return Response({
            "success": True,
            "message": "Credential shared with verifier",
            "presentation": presentation
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_credential_requests_view(request):
    """
    List all credential requests sent by holder
    """
    user = request.user
    
    try:
        # In production, fetch from CredentialRequest model
        # For now, return empty list
        requests = []
        
        return Response({
            "success": True,
            "requests": requests
        })
        
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_shared_credentials_view(request):
    """
    List all credentials shared by holder
    """
    user = request.user
    
    try:
        # In production, fetch from CredentialPresentation model
        # For now, return empty list
        presentations = []
        
        return Response({
            "success": True,
            "presentations": presentations
        })
        
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def get_holder_info_view(request):
    """
    Get complete holder information (for sharing with verifiers)
    Returns holder's DID and public key
    """
    user = request.user
    
    try:
        from ..models import DID, DIDKey
        
        holder_did = DID.objects.filter(
            wallet__user=user,
            is_primary=True
        ).first()
        
        if not holder_did:
            return Response(
                {"error": "Holder DID not found"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get public key
        public_key = DIDKey.objects.filter(
            did=holder_did,
            is_active=True
        ).first()
        
        return Response({
            "success": True,
            "holder_info": {
                "did": holder_did.did,
                "public_key": public_key.public_key if public_key else None,
                "algorithm": public_key.algorithm if public_key else None,
                "name": user.identity.full_name if hasattr(user, 'identity') else user.username
            }
        })
        
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
