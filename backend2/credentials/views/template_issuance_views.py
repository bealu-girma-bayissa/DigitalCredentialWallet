"""
Template-based Credential Issuance Views

API views for issuing credentials using templates.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.utils import timezone

from credentials.models import Credential, CredentialTemplate
from credentials.serializers import CredentialSerializer
from credentials.services.template_issuance_service import TemplateIssuanceService
from organizations.models import OrganizationMember


class TemplateIssuanceViewSet(viewsets.ViewSet):
    """
    ViewSet for template-based credential issuance.
    
    Endpoints:
    - POST /issuer/templates/{template_id}/issue/ - Issue single credential
    - POST /issuer/templates/{template_id}/bulk-validate/ - Validate CSV
    - POST /issuer/templates/{template_id}/bulk-issue/ - Issue bulk credentials
    - GET /issuer/credentials/ - List issued credentials
    - GET /issuer/credentials/{id}/ - Get credential details
    - POST /issuer/credentials/{id}/revoke/ - Revoke credential
    - POST /issuer/credentials/{id}/expire/ - Manually expire credential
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
    
    @action(detail=False, methods=['post'], url_path='templates/(?P<template_id>[^/.]+)/issue')
    def issue_single(self, request, template_id=None):
        """Issue a single credential from a template."""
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
        
        # Validate request data
        holder_email = request.data.get('holder_email')
        field_values = request.data.get('field_values', {})
        expiry_days = request.data.get('expiry_days')
        
        if not holder_email:
            return Response(
                {'error': 'holder_email is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            service = TemplateIssuanceService()
            credential = service.issue_credential_from_template(
                template=template,
                holder_email=holder_email,
                field_values=field_values,
                issuer_user=request.user,
                expiry_days=expiry_days,
            )
            
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'], url_path='templates/(?P<template_id>[^/.]+)/bulk-validate')
    def bulk_validate(self, request, template_id=None):
        """Validate CSV file for bulk issuance."""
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
        
        # Get CSV file
        csv_file = request.FILES.get('csv_file')
        if not csv_file:
            return Response(
                {'error': 'csv_file is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            csv_content = csv_file.read().decode('utf-8')
            
            # Validate CSV structure
            import csv
            import io
            
            csv_reader = csv.DictReader(io.StringIO(csv_content))
            
            if not csv_reader.fieldnames:
                return Response(
                    {'error': 'CSV file is empty'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check first column
            if csv_reader.fieldnames[0] != 'holder_email':
                return Response(
                    {'error': 'First column must be "holder_email"'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check template fields
            template_field_names = set(
                template.fields.values_list('field_name', flat=True)
            )
            csv_field_names = set(csv_reader.fieldnames[1:])
            
            missing_fields = template_field_names - csv_field_names
            if missing_fields:
                return Response(
                    {
                        'error': f'CSV missing required fields: {", ".join(missing_fields)}',
                        'missing_fields': list(missing_fields),
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Count rows
            row_count = sum(1 for _ in csv_reader)
            
            return Response({
                'valid': True,
                'row_count': row_count,
                'template_fields': list(template_field_names),
                'csv_fields': list(csv_field_names),
            }, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': f'CSV validation error: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['post'], url_path='templates/(?P<template_id>[^/.]+)/bulk-issue')
    def bulk_issue(self, request, template_id=None):
        """Issue multiple credentials from CSV file."""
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
        
        # Get CSV file
        csv_file = request.FILES.get('csv_file')
        if not csv_file:
            return Response(
                {'error': 'csv_file is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            csv_content = csv_file.read().decode('utf-8')
            expiry_days = request.data.get('expiry_days')
            
            service = TemplateIssuanceService()
            results = service.bulk_issue_credentials(
                template=template,
                csv_file_content=csv_content,
                issuer_user=request.user,
                expiry_days=expiry_days,
            )
            
            return Response(results, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def list_issued(self, request):
        """List credentials issued by the organization."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Get filter parameters
        template_id = request.query_params.get('template_id')
        cred_status = request.query_params.get('status')
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        
        try:
            service = TemplateIssuanceService()
            credentials = service.get_issued_credentials(
                organization=organization,
                template_id=template_id,
                status=cred_status,
                start_date=start_date,
                end_date=end_date,
            )
            
            serializer = CredentialSerializer(credentials, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'], url_path='credentials/(?P<credential_id>[^/.]+)')
    def get_credential(self, request, credential_id=None):
        """Get credential details."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        credential = get_object_or_404(
            Credential,
            id=credential_id,
            organization=organization
        )
        
        serializer = CredentialSerializer(credential)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['post'], url_path='credentials/(?P<credential_id>[^/.]+)/revoke')
    def revoke(self, request, credential_id=None):
        """Revoke a credential."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        credential = get_object_or_404(
            Credential,
            id=credential_id,
            organization=organization
        )
        
        reason = request.data.get('reason', '')
        
        try:
            service = TemplateIssuanceService()
            credential = service.revoke_credential(
                credential=credential,
                revoked_by=request.user,
                reason=reason,
            )
            
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'], url_path='credentials/(?P<credential_id>[^/.]+)/expire')
    def expire(self, request, credential_id=None):
        """Manually expire a credential."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        credential = get_object_or_404(
            Credential,
            id=credential_id,
            organization=organization
        )
        
        reason = request.data.get('reason', '')
        
        try:
            service = TemplateIssuanceService()
            credential = service.expire_credential(
                credential=credential,
                expired_by=request.user,
                reason=reason,
            )
            
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'], url_path='credentials/(?P<credential_id>[^/.]+)/set-expiry')
    def set_expiry(self, request, credential_id=None):
        """Set credential expiry date."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        credential = get_object_or_404(
            Credential,
            id=credential_id,
            organization=organization
        )
        
        expiry_days = request.data.get('expiry_days')
        if not expiry_days:
            return Response(
                {'error': 'expiry_days is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            service = TemplateIssuanceService()
            credential = service.set_credential_expiry(
                credential=credential,
                expiry_days=int(expiry_days),
            )
            
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
