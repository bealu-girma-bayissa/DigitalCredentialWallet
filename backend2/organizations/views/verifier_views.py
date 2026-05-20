"""
Verifier Views

API views for verifier profile and API key management.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from organizations.models import Organization, OrganizationMember
from organizations.serializers import (
    VerifierProfileSerializer,
    VerifierProfileUpdateSerializer,
    VerifierApiKeySerializer,
    VerifierApiKeyCreateSerializer,
)
from organizations.services.verifier_service import VerifierService


class VerifierProfileViewSet(viewsets.ViewSet):
    """
    ViewSet for verifier profile management.
    
    Endpoints:
    - GET /verifier/profile/ - Get verifier profile
    - PATCH /verifier/profile/ - Update verifier profile
    - POST /verifier/api-keys/ - Create API key
    - GET /verifier/api-keys/ - List API keys
    - DELETE /verifier/api-keys/{id}/ - Revoke API key
    """
    
    permission_classes = [IsAuthenticated]
    
    def get_verifier_organization(self, request):
        """Get the verifier organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['verifier_staff', 'manager']
        ).first()
        
        if not membership:
            return None
        
        return membership.organization
    
    def list(self, request):
        """Get verifier profile."""
        organization = self.get_verifier_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any verifier organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        profile_data = VerifierService.get_verifier_profile(organization)
        if not profile_data:
            return Response(
                {'error': 'Verifier profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        return Response(profile_data, status=status.HTTP_200_OK)
    
    def partial_update(self, request):
        """Update verifier profile."""
        organization = self.get_verifier_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any verifier organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = VerifierProfileUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_profile = VerifierService.update_verifier_profile(
                organization,
                serializer.validated_data
            )
            profile_data = VerifierService.get_verifier_profile(organization)
            return Response(profile_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['post'], url_path='api-keys')
    def create_api_key(self, request):
        """Create a new API key."""
        organization = self.get_verifier_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any verifier organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = VerifierApiKeyCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            key_data = VerifierService.generate_api_key(
                organization=organization,
                name=serializer.validated_data['name'],
                created_by_user=request.user
            )
            return Response(key_data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'], url_path='api-keys')
    def list_api_keys(self, request):
        """List all API keys."""
        organization = self.get_verifier_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any verifier organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            keys = VerifierService.get_api_keys(organization)
            return Response({'results': keys}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['delete'], url_path='api-keys/(?P<key_id>[^/.]+)')
    def revoke_api_key(self, request, key_id=None):
        """Revoke an API key."""
        organization = self.get_verifier_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any verifier organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            VerifierService.revoke_api_key(key_id)
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
