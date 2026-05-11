"""
Issuer Settings Views

API views for issuer settings, preferences, and security configurations.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from organizations.models import Organization, OrganizationMember
from organizations.serializers import (
    IssuerSettingsSerializer,
    IssuerBrandingSerializer,
    IssuerContactInfoSerializer,
    IssuerNotificationPreferencesSerializer,
    IssuerSecuritySettingsSerializer,
)
from organizations.services.issuer_settings_service import IssuerSettingsService


class IssuerSettingsViewSet(viewsets.ViewSet):
    """
    ViewSet for issuer settings management.
    
    Endpoints:
    - GET /issuer/settings/ - Get all settings
    - PATCH /issuer/settings/branding/ - Update branding
    - PATCH /issuer/settings/contact/ - Update contact info
    - GET /issuer/settings/notifications/ - Get notification preferences
    - PATCH /issuer/settings/notifications/ - Update notification preferences
    - GET /issuer/settings/security/ - Get security settings
    - PATCH /issuer/settings/security/ - Update security settings
    - GET /issuer/settings/api-credentials/ - Get API credentials
    - POST /issuer/settings/api-credentials/regenerate/ - Regenerate API credentials
    - GET /issuer/settings/audit-log/ - Get audit log
    """
    
    permission_classes = [IsAuthenticated]
    
    def get_issuer_organization(self, request):
        """Get the issuer organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['issuer_staff', 'manager']
        ).first()
        
        if not membership:
            return None
        
        return membership.organization
    
    def list(self, request):
        """Get all issuer settings."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        settings_data = IssuerSettingsService.get_issuer_settings(organization)
        return Response(settings_data, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['patch'])
    def branding(self, request):
        """Update issuer branding settings."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = IssuerBrandingSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_org = IssuerSettingsService.update_branding(
                organization,
                serializer.validated_data
            )
            branding_data = {
                'logo_url': updated_org.logo_url,
                'seal_url': updated_org.seal_url,
                'brand_color': updated_org.brand_color,
            }
            return Response(branding_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['patch'])
    def contact(self, request):
        """Update issuer contact information."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = IssuerContactInfoSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_org = IssuerSettingsService.update_contact_info(
                organization,
                serializer.validated_data
            )
            contact_data = {
                'official_email': updated_org.official_email,
                'official_phone': updated_org.official_phone,
                'website_url': updated_org.website_url,
            }
            return Response(contact_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'])
    def notifications(self, request):
        """Get notification preferences."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        preferences = IssuerSettingsService.get_notification_preferences(organization)
        return Response(preferences, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['patch'], url_path='notifications')
    def update_notifications(self, request):
        """Update notification preferences."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = IssuerNotificationPreferencesSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_prefs = IssuerSettingsService.update_notification_preferences(
                organization,
                serializer.validated_data
            )
            return Response(updated_prefs, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'])
    def security(self, request):
        """Get security settings."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        settings_data = IssuerSettingsService.get_security_settings(organization)
        return Response(settings_data, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['patch'], url_path='security')
    def update_security(self, request):
        """Update security settings."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = IssuerSecuritySettingsSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_settings = IssuerSettingsService.update_security_settings(
                organization,
                serializer.validated_data
            )
            return Response(updated_settings, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'], url_path='api-credentials')
    def api_credentials(self, request):
        """Get API credentials."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        credentials = IssuerSettingsService.get_api_credentials(organization)
        return Response(credentials, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['post'], url_path='api-credentials/regenerate')
    def regenerate_api_credentials(self, request):
        """Regenerate API credentials."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            new_credentials = IssuerSettingsService.regenerate_api_credentials(organization)
            return Response(new_credentials, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'], url_path='audit-log')
    def audit_log(self, request):
        """Get audit log."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        limit = int(request.query_params.get('limit', 50))
        offset = int(request.query_params.get('offset', 0))
        
        audit_data = IssuerSettingsService.get_audit_log(organization, limit, offset)
        return Response(audit_data, status=status.HTTP_200_OK)
