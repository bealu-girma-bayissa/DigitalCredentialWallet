"""
Template Views

API views for credential template management.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from credentials.models import CredentialTemplate, TemplateField
from credentials.serializers import (
    CredentialTemplateSerializer,
    TemplateCreateSerializer,
    TemplateUpdateSerializer,
    TemplatePreviewSerializer,
    TemplateFieldSerializer,
    TemplateFieldCreateSerializer,
    TemplateFieldUpdateSerializer,
)
from credentials.services.template_service import TemplateService
from organizations.models import OrganizationMember


class TemplateViewSet(viewsets.ViewSet):
    """
    ViewSet for credential template management.
    
    Endpoints:
    - POST /issuer/templates/ - Create template
    - GET /issuer/templates/ - List templates
    - GET /issuer/templates/{id}/ - Get template details
    - PATCH /issuer/templates/{id}/ - Update template
    - DELETE /issuer/templates/{id}/ - Deactivate template
    - POST /issuer/templates/{id}/preview/ - Preview template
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
    
    def create(self, request):
        """Create a new template."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = TemplateCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            template = TemplateService.create_template(
                organization=organization,
                **serializer.validated_data
            )
            response_serializer = CredentialTemplateSerializer(template)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def list(self, request):
        """List all templates for the issuer."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        templates = TemplateService.get_templates(organization)
        serializer = CredentialTemplateSerializer(templates, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def retrieve(self, request, pk=None):
        """Get template details."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=pk,
            organization=organization
        )
        
        serializer = CredentialTemplateSerializer(template)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def partial_update(self, request, pk=None):
        """Update a template."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=pk,
            organization=organization
        )
        
        serializer = TemplateUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_template = TemplateService.update_template(
                str(template.id),
                serializer.validated_data
            )
            response_serializer = CredentialTemplateSerializer(updated_template)
            return Response(response_serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def destroy(self, request, pk=None):
        """Deactivate a template."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=pk,
            organization=organization
        )
        
        try:
            TemplateService.deactivate_template(str(template.id))
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['post'])
    def preview(self, request, pk=None):
        """Preview template with sample data."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=pk,
            organization=organization
        )
        
        serializer = TemplatePreviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            preview_data = TemplateService.preview_template(
                str(template.id),
                serializer.validated_data['sample_data']
            )
            return Response(preview_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class TemplateFieldViewSet(viewsets.ViewSet):
    """
    ViewSet for template field management.
    
    Endpoints:
    - POST /issuer/templates/{template_id}/fields/ - Add field
    - GET /issuer/templates/{template_id}/fields/ - List fields
    - PATCH /issuer/templates/{template_id}/fields/{id}/ - Update field
    - DELETE /issuer/templates/{template_id}/fields/{id}/ - Delete field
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
    
    def create(self, request, template_id=None):
        """Add a field to a template."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=template_id,
            organization=organization
        )
        
        serializer = TemplateFieldCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            field = TemplateService.add_field(
                str(template.id),
                **serializer.validated_data
            )
            response_serializer = TemplateFieldSerializer(field)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def list(self, request, template_id=None):
        """List all fields for a template."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=template_id,
            organization=organization
        )
        
        fields = TemplateService.get_template_fields(str(template.id))
        serializer = TemplateFieldSerializer(fields, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def partial_update(self, request, template_id=None, pk=None):
        """Update a template field."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=template_id,
            organization=organization
        )
        
        field = get_object_or_404(
            TemplateField,
            id=pk,
            template=template
        )
        
        serializer = TemplateFieldUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            updated_field = TemplateService.update_field(
                str(field.id),
                serializer.validated_data
            )
            response_serializer = TemplateFieldSerializer(updated_field)
            return Response(response_serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def destroy(self, request, template_id=None, pk=None):
        """Delete a template field."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        template = get_object_or_404(
            CredentialTemplate,
            id=template_id,
            organization=organization
        )
        
        field = get_object_or_404(
            TemplateField,
            id=pk,
            template=template
        )
        
        try:
            TemplateService.delete_field(str(field.id))
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
