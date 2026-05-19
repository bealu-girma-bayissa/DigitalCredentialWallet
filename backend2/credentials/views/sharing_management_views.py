"""
Authenticated views for managing credential sharing.
Allows holders and issuers to enable/disable sharing.
"""

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from ..models import Credential
from ..serializers import CredentialSerializer
from ..services.sharing_service import CredentialSharingService


class CredentialSharingManagementViewSet(viewsets.ViewSet):
    """
    ViewSet for managing credential sharing.
    
    Actions:
    - enable_sharing: Enable public sharing for a credential
    - disable_sharing: Disable public sharing for a credential
    - get_share_link: Get the public share link for a credential
    - get_share_stats: Get sharing statistics
    """
    
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['post'])
    def enable_sharing(self, request):
        """
        Enable public sharing for a credential.
        
        Expected POST data:
        {
            "credential_id": "uuid",
            "metadata": {
                "title": "My Certification",
                "description": "Cisco CCNA Certification"
            }
        }
        
        Returns:
            Share token and share URL
        """
        credential_id = request.data.get('credential_id')
        metadata = request.data.get('metadata', {})
        disclosed_claims = request.data.get('disclosed_claims', None)
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get the credential
        credential = get_object_or_404(Credential, id=credential_id)
        
        # Check permissions
        if credential.wallet and credential.wallet.user != request.user:
            if credential.organization.user != request.user:
                return Response(
                    {'error': 'Permission denied'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        try:
            # If selective disclosure claims are specified, store them in the sharing metadata
            if disclosed_claims is not None:
                metadata['disclosed_claims'] = disclosed_claims

            # Enable sharing
            share_token = CredentialSharingService.enable_sharing(
                credential,
                metadata
            )
            
            # Get the share URL
            share_url = credential.get_share_url(
                base_url=request.build_absolute_uri('/').rstrip('/')
            )
            
            return Response(
                {
                    'share_token': share_token,
                    'share_url': share_url,
                    'qr_code': CredentialSharingService.generate_qr_code(
                        credential,
                        share_url
                    ),
                },
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['post'])
    def disable_sharing(self, request):
        """
        Disable public sharing for a credential.
        
        Expected POST data:
        {
            "credential_id": "uuid"
        }
        
        Returns:
            Success message
        """
        credential_id = request.data.get('credential_id')
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get the credential
        credential = get_object_or_404(Credential, id=credential_id)
        
        # Check permissions
        if credential.wallet and credential.wallet.user != request.user:
            if credential.organization.user != request.user:
                return Response(
                    {'error': 'Permission denied'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        # Disable sharing
        CredentialSharingService.disable_sharing(credential)
        
        return Response(
            {'message': 'Sharing disabled'},
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'])
    def get_share_link(self, request):
        """
        Get the public share link for a credential.
        
        Query parameters:
        - credential_id: The credential ID
        
        Returns:
            Share URL and QR code
        """
        credential_id = request.query_params.get('credential_id')
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get the credential
        credential = get_object_or_404(Credential, id=credential_id)
        
        # Check permissions
        if credential.wallet and credential.wallet.user != request.user:
            if credential.organization.user != request.user:
                return Response(
                    {'error': 'Permission denied'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        if not credential.is_shareable:
            return Response(
                {'error': 'Credential is not shareable'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get the share URL
        share_url = credential.get_share_url(
            base_url=request.build_absolute_uri('/').rstrip('/')
        )
        
        return Response(
            {
                'share_token': credential.share_token,
                'share_url': share_url,
                'qr_code': CredentialSharingService.generate_qr_code(
                    credential,
                    share_url
                ),
            },
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'])
    def get_share_stats(self, request):
        """
        Get sharing statistics for the user's organization.
        
        Returns:
            Sharing statistics
        """
        # Get the user's organization
        try:
            organization = request.user.organization
        except Exception:
            return Response(
                {'error': 'User does not have an organization'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get statistics
        stats = CredentialSharingService.get_credential_statistics(
            organization.id
        )
        
        return Response(stats, status=status.HTTP_200_OK)
