"""
Credential Verification Views

API endpoints for verifying credentials and tracking verification activity.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.shortcuts import get_object_or_404

from credentials.models import Credential, CredentialVerification
from verification.services.credential_verification_service import CredentialVerificationService
from verification.serializers.credential_verification_serializers import (
    CredentialVerificationSerializer,
    CredentialVerificationStatusSerializer,
    CredentialVerificationHistorySerializer,
    CredentialVerificationStatisticsSerializer,
)


class CredentialVerificationViewSet(viewsets.ViewSet):
    """
    ViewSet for credential verification operations.
    
    Endpoints:
    - POST /verify/ - Verify credential by token
    - GET /verify/{credential_id}/ - Get verification status
    - GET /verify/{credential_id}/history/ - Get verification history
    - GET /verify/{credential_id}/statistics/ - Get verification statistics
    """
    
    permission_classes = [IsAuthenticated]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.verification_service = CredentialVerificationService()
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def verify(self, request):
        """
        Verify a credential using a verification token.
        
        Request body:
        {
            "verification_token": "string",
            "verification_method": "url|qr|api|manual" (optional, default: url)
        }
        """
        verification_token = request.data.get('verification_token')
        verification_method = request.data.get('verification_method', 'url')
        
        if not verification_token:
            return Response(
                {'error': 'verification_token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get IP address and user agent
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        # Verify credential
        result = self.verification_service.verify_credential_by_token(
            verification_token=verification_token,
            ip_address=ip_address,
            user_agent=user_agent,
            verification_method=verification_method,
        )
        
        serializer = CredentialVerificationSerializer(result)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def verify_by_id(self, request):
        """
        Verify a credential by its ID (API verification).
        
        Query parameters:
        - credential_id: Credential UUID
        """
        credential_id = request.query_params.get('credential_id')
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get IP address and user agent
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        # Verify credential
        result = self.verification_service.verify_credential_by_id(
            credential_id=credential_id,
            ip_address=ip_address,
            user_agent=user_agent,
        )
        
        serializer = CredentialVerificationSerializer(result)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def status(self, request):
        """
        Get verification status of a credential.
        
        Query parameters:
        - credential_id: Credential UUID
        """
        credential_id = request.query_params.get('credential_id')
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        result = self.verification_service.get_verification_status(
            credential_id=credential_id
        )
        
        if 'error' in result:
            return Response(result, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CredentialVerificationStatusSerializer(result)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def history(self, request):
        """
        Get verification history for a credential.
        
        Query parameters:
        - credential_id: Credential UUID
        - limit: Maximum number of records (default: 100)
        """
        credential_id = request.query_params.get('credential_id')
        limit = int(request.query_params.get('limit', 100))
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        result = self.verification_service.get_verification_history(
            credential_id=credential_id,
            limit=limit,
        )
        
        serializer = CredentialVerificationHistorySerializer(
            {'history': result},
            context={'credential_id': credential_id}
        )
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def statistics(self, request):
        """
        Get verification statistics for a credential.
        
        Query parameters:
        - credential_id: Credential UUID
        """
        credential_id = request.query_params.get('credential_id')
        
        if not credential_id:
            return Response(
                {'error': 'credential_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        result = self.verification_service.get_verification_statistics(
            credential_id=credential_id
        )
        
        if not result:
            return Response(result, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CredentialVerificationStatisticsSerializer(result)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_credentials_verification(self, request):
        """
        Get verification statistics for all credentials issued by the authenticated user's organization.
        
        Requires authentication.
        """
        user = request.user
        
        if not user.organization_id:
            return Response(
                {'error': 'User is not associated with an organization'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get all credentials issued by this organization
        credentials = Credential.objects.filter(
            organization_id=user.organization_id
        )
        
        stats = []
        for credential in credentials:
            stat = self.verification_service.get_verification_statistics(
                credential_id=str(credential.id)
            )
            if stat:
                stats.append(stat)
        
        serializer = CredentialVerificationStatisticsSerializer(
            stats,
            many=True
        )
        return Response(serializer.data)
    
    # Helper methods
    
    def _get_client_ip(self, request):
        """Extract client IP address from request."""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class PublicCredentialVerificationView:
    """
    Public view for verifying credentials via verification URL.
    
    This view is accessed by the public (no authentication required).
    URL format: /verify/{verification_token}/
    """
    
    def __init__(self):
        self.verification_service = CredentialVerificationService()
    
    def get(self, request, verification_token):
        """
        Verify a credential using a verification token.
        
        Returns HTML page with credential verification result.
        """
        ip_address = self._get_client_ip(request)
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        result = self.verification_service.verify_credential_by_token(
            verification_token=verification_token,
            ip_address=ip_address,
            user_agent=user_agent,
            verification_method='url',
        )
        
        # Return JSON response
        return Response(result)
    
    def _get_client_ip(self, request):
        """Extract client IP address from request."""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
