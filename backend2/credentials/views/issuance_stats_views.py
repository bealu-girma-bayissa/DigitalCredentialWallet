"""
Issuance Statistics Views

API views for credential issuance statistics and monitoring.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from credentials.services.issuance_stats_service import IssuanceStatsService
from credentials.models import CredentialTemplate
from organizations.models import OrganizationMember


class IssuanceStatsViewSet(viewsets.ViewSet):
    """
    ViewSet for issuance statistics and monitoring.
    
    Endpoints:
    - GET /issuer/stats/organization/ - Organization-wide statistics
    - GET /issuer/stats/templates/{template_id}/ - Template-specific statistics
    - GET /issuer/stats/bulk-jobs/ - Bulk job statistics
    - GET /issuer/stats/holders/ - Holder statistics
    - GET /issuer/stats/revocations/ - Revocation statistics
    - GET /issuer/stats/performance/ - Performance metrics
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
    
    @action(detail=False, methods=['get'])
    def organization(self, request):
        """Get organization-wide issuance statistics."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            stats = IssuanceStatsService.get_organization_stats(organization)
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'], url_path='templates/(?P<template_id>[^/.]+)')
    def template_stats(self, request, template_id=None):
        """Get statistics for a specific template."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            template = CredentialTemplate.objects.get(
                id=template_id,
                organization=organization
            )
            stats = IssuanceStatsService.get_template_stats(template)
            return Response(stats, status=status.HTTP_200_OK)
        except CredentialTemplate.DoesNotExist:
            return Response(
                {'error': 'Template not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def bulk_jobs(self, request):
        """Get bulk job statistics."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            start_date = request.query_params.get('start_date')
            end_date = request.query_params.get('end_date')
            
            stats = IssuanceStatsService.get_bulk_job_stats(
                organization=organization,
                start_date=start_date,
                end_date=end_date,
            )
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def holders(self, request):
        """Get holder statistics."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            stats = IssuanceStatsService.get_holder_stats(organization)
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def revocations(self, request):
        """Get revocation statistics."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            stats = IssuanceStatsService.get_revocation_stats(organization)
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def performance(self, request):
        """Get performance metrics."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            metrics = IssuanceStatsService.get_performance_metrics(organization)
            return Response(metrics, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
