"""
Admin portal views for issuer and verifier management.

Provides endpoints for:
- Issuer: Manage credentials, revocations, status lists
- Verifier: Manage verification requests, results
- Admin: Manage trust registry, accreditations
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.shortcuts import get_object_or_404
from django.db.models import Q

from credentials.models import Credential, CredentialType
from credentials.serializers import CredentialSerializer
from credentials.services.status_list_service import StatusListService
from organizations.models import Organization
from trust_registry.models import IssuerAccreditation, CredentialTypeAuthorization
from trust_registry.serializers import (
    IssuerAccreditationSerializer,
    CredentialTypeAuthorizationSerializer
)
from verification.models import VerificationRequest, VerificationResult, Presentation
from verification.serializers import (
    VerificationRequestSerializer,
    VerificationResultSerializer,
    PresentationSerializer
)


class IssuerAdminViewSet(viewsets.ViewSet):
    """
    Admin endpoints for issuer organizations.
    
    Endpoints:
    - GET /api/admin/issuer/credentials/ - List issued credentials
    - POST /api/admin/issuer/credentials/{id}/revoke/ - Revoke credential
    - GET /api/admin/issuer/status-lists/ - List status lists
    - GET /api/admin/issuer/accreditation/ - Get issuer accreditation
    """
    
    permission_classes = [IsAuthenticated]
    
    def get_issuer_org(self, request):
        """Get the issuer organization for the current user."""
        org = Organization.objects.filter(
            created_by=request.user,
            organization_type__name__in=['University', 'Government', 'Employer']
        ).first()
        
        if not org:
            raise PermissionError("User is not associated with an issuer organization")
        
        return org
    
    @action(detail=False, methods=['get'])
    def credentials(self, request):
        """List all credentials issued by this organization."""
        org = self.get_issuer_org(request)
        credentials = Credential.objects.filter(organization=org).order_by('-issued_at')
        
        # Filter by status if provided
        status_filter = request.query_params.get('status')
        if status_filter:
            credentials = credentials.filter(status=status_filter)
        
        serializer = CredentialSerializer(credentials, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def credential_stats(self, request):
        """Get credential statistics for issuer."""
        org = self.get_issuer_org(request)
        
        total = Credential.objects.filter(organization=org).count()
        active = Credential.objects.filter(
            organization=org,
            status=Credential.Status.ACTIVE
        ).count()
        revoked = Credential.objects.filter(
            organization=org,
            status=Credential.Status.REVOKED
        ).count()
        expired = Credential.objects.filter(
            organization=org,
            status=Credential.Status.EXPIRED
        ).count()
        
        return Response({
            'total': total,
            'active': active,
            'revoked': revoked,
            'expired': expired
        })
    
    @action(detail=False, methods=['post'])
    def revoke_credential(self, request):
        """Revoke a credential."""
        org = self.get_issuer_org(request)
        credential_id = request.data.get('credential_id')
        reason = request.data.get('reason', '')
        
        credential = get_object_or_404(
            Credential,
            id=credential_id,
            organization=org
        )
        
        # Revoke using status list service
        try:
            event = StatusListService.revoke_credential(
                credential=credential,
                reason=reason,
                performed_by=request.user
            )
            
            return Response({
                'success': True,
                'message': f'Credential {credential_id} revoked',
                'event_id': str(event.id)
            })
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'])
    def status_lists(self, request):
        """List status lists for this issuer."""
        org = self.get_issuer_org(request)
        
        from credentials.models import StatusList
        status_lists = StatusList.objects.filter(
            issuer_did=org.organization_did
        ).order_by('-created_at')
        
        data = []
        for sl in status_lists:
            data.append({
                'id': str(sl.id),
                'version': sl.version,
                'status': sl.status,
                'length': sl.length,
                'allocated_count': sl.allocated_count,
                'revoked_count': sl.revoked_count,
                'created_at': sl.created_at.isoformat()
            })
        
        return Response(data)
    
    @action(detail=False, methods=['get'])
    def accreditation(self, request):
        """Get issuer accreditation status."""
        org = self.get_issuer_org(request)
        
        accreditation = IssuerAccreditation.objects.filter(
            organization=org
        ).first()
        
        if not accreditation:
            return Response(
                {'error': 'No accreditation found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = IssuerAccreditationSerializer(accreditation)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def authorizations(self, request):
        """Get credential type authorizations."""
        org = self.get_issuer_org(request)
        
        accreditation = IssuerAccreditation.objects.filter(
            organization=org
        ).first()
        
        if not accreditation:
            return Response([])
        
        authorizations = CredentialTypeAuthorization.objects.filter(
            issuer_accreditation=accreditation
        )
        
        serializer = CredentialTypeAuthorizationSerializer(authorizations, many=True)
        return Response(serializer.data)


class VerifierAdminViewSet(viewsets.ViewSet):
    """
    Admin endpoints for verifier organizations.
    
    Endpoints:
    - GET /api/admin/verifier/verification-requests/ - List verification requests
    - GET /api/admin/verifier/verification-results/ - List verification results
    - GET /api/admin/verifier/presentations/ - List received presentations
    """
    
    permission_classes = [IsAuthenticated]
    
    def get_verifier_org(self, request):
        """Get the verifier organization for the current user."""
        org = Organization.objects.filter(
            created_by=request.user
        ).first()
        
        if not org:
            raise PermissionError("User is not associated with a verifier organization")
        
        return org
    
    @action(detail=False, methods=['get'])
    def verification_requests(self, request):
        """List verification requests created by this verifier."""
        org = self.get_verifier_org(request)
        
        requests = VerificationRequest.objects.filter(
            verifier_org=org
        ).order_by('-created_at')
        
        serializer = VerificationRequestSerializer(requests, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def verification_results(self, request):
        """List verification results for this verifier."""
        org = self.get_verifier_org(request)
        
        results = VerificationResult.objects.filter(
            verification_request__verifier_org=org
        ).order_by('-created_at')
        
        serializer = VerificationResultSerializer(results, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def presentations(self, request):
        """List presentations received by this verifier."""
        org = self.get_verifier_org(request)
        
        presentations = Presentation.objects.filter(
            verifier_org=org
        ).order_by('-created_at')
        
        serializer = PresentationSerializer(presentations, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def verification_stats(self, request):
        """Get verification statistics for verifier."""
        org = self.get_verifier_org(request)
        
        total_requests = VerificationRequest.objects.filter(
            verifier_org=org
        ).count()
        
        total_results = VerificationResult.objects.filter(
            verification_request__verifier_org=org
        ).count()
        
        successful = VerificationResult.objects.filter(
            verification_request__verifier_org=org,
            status=VerificationResult.VerificationStatus.SUCCESS
        ).count()
        
        failed = VerificationResult.objects.filter(
            verification_request__verifier_org=org,
            status=VerificationResult.VerificationStatus.FAILED
        ).count()
        
        return Response({
            'total_requests': total_requests,
            'total_results': total_results,
            'successful': successful,
            'failed': failed,
            'success_rate': (successful / total_results * 100) if total_results > 0 else 0
        })


class AdminTrustRegistryViewSet(viewsets.ViewSet):
    """
    Admin endpoints for trust registry management.
    
    Endpoints:
    - GET /api/admin/trust-registry/accreditations/ - List all accreditations
    - POST /api/admin/trust-registry/accreditations/{id}/approve/ - Approve accreditation
    - POST /api/admin/trust-registry/accreditations/{id}/revoke/ - Revoke accreditation
    """
    
    permission_classes = [IsAdminUser]
    
    @action(detail=False, methods=['get'])
    def accreditations(self, request):
        """List all issuer accreditations."""
        accreditations = IssuerAccreditation.objects.all().order_by('-created_at')
        
        # Filter by status if provided
        status_filter = request.query_params.get('status')
        if status_filter:
            accreditations = accreditations.filter(status=status_filter)
        
        serializer = IssuerAccreditationSerializer(accreditations, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def approve_accreditation(self, request):
        """Approve an issuer accreditation."""
        accreditation_id = request.data.get('accreditation_id')
        
        accreditation = get_object_or_404(
            IssuerAccreditation,
            id=accreditation_id
        )
        
        from trust_registry.services import IssuerAccreditationService
        
        try:
            updated = IssuerAccreditationService.approve_accreditation(
                accreditation=accreditation,
                approved_by=request.user
            )
            
            serializer = IssuerAccreditationSerializer(updated)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['post'])
    def revoke_accreditation(self, request):
        """Revoke an issuer accreditation."""
        accreditation_id = request.data.get('accreditation_id')
        reason = request.data.get('reason', '')
        
        accreditation = get_object_or_404(
            IssuerAccreditation,
            id=accreditation_id
        )
        
        from trust_registry.services import IssuerAccreditationService
        
        try:
            updated = IssuerAccreditationService.revoke_accreditation(
                accreditation=accreditation,
                reason=reason,
                revoked_by=request.user
            )
            
            serializer = IssuerAccreditationSerializer(updated)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
