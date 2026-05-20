"""
Trust Registry API Views

API endpoints for trust registry management.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.shortcuts import get_object_or_404
from django.core.exceptions import ValidationError

from .models import (
    IssuerAccreditation,
    CredentialTypeAuthorization,
    VerifierAuthorization,
    AccreditationAuditLog,
)
from .serializers import (
    IssuerAccreditationSerializer,
    CreateIssuerAccreditationSerializer,
    CredentialTypeAuthorizationSerializer,
    AuthorizeCredentialTypeSerializer,
    VerifierAuthorizationSerializer,
    AuthorizeVerifierSerializer,
    AccreditationAuditLogSerializer,
    TrustRegistryStatusSerializer,
    VerifierStatusSerializer,
)
from .services import (
    IssuerAccreditationService,
    CredentialTypeAuthorizationService,
    VerifierAuthorizationService,
    TrustRegistryQueryService,
)
from organizations.models import Organization
from credentials.models import CredentialType


class IssuerAccreditationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing issuer accreditations.
    
    Endpoints:
    - GET /api/trust-registry/issuer-accreditations/ - List accreditations
    - POST /api/trust-registry/issuer-accreditations/ - Create accreditation
    - GET /api/trust-registry/issuer-accreditations/{id}/ - Get accreditation
    - PATCH /api/trust-registry/issuer-accreditations/{id}/ - Update accreditation
    - POST /api/trust-registry/issuer-accreditations/{id}/approve/ - Approve
    - POST /api/trust-registry/issuer-accreditations/{id}/suspend/ - Suspend
    - POST /api/trust-registry/issuer-accreditations/{id}/revoke/ - Revoke
    - POST /api/trust-registry/issuer-accreditations/{id}/renew/ - Renew
    - GET /api/trust-registry/issuer-accreditations/{id}/audit-logs/ - Audit logs
    """
    
    queryset = IssuerAccreditation.objects.all()
    serializer_class = IssuerAccreditationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CreateIssuerAccreditationSerializer
        return IssuerAccreditationSerializer
    
    def create(self, request, *args, **kwargs):
        """Create a new issuer accreditation."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            organization = Organization.objects.get(
                id=serializer.validated_data['organization_id']
            )
            
            accreditation = IssuerAccreditationService.create_accreditation(
                organization=organization,
                issuer_did=serializer.validated_data['issuer_did'],
                valid_until=serializer.validated_data['valid_until'],
                accreditation_type=serializer.validated_data.get(
                    'accreditation_type',
                    IssuerAccreditation.AccreditationType.PROVISIONAL
                ),
                accreditation_level=serializer.validated_data.get(
                    'accreditation_level',
                    1
                ),
                accredited_by=request.user,
                notes=serializer.validated_data.get('notes', ''),
                metadata=serializer.validated_data.get('metadata', {}),
            )
            
            output_serializer = IssuerAccreditationSerializer(accreditation)
            return Response(
                output_serializer.data,
                status=status.HTTP_201_CREATED
            )
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve a pending accreditation."""
        accreditation = self.get_object()
        
        try:
            accreditation = IssuerAccreditationService.approve_accreditation(
                accreditation=accreditation,
                approved_by=request.user,
                notes=request.data.get('notes', ''),
            )
            
            serializer = self.get_serializer(accreditation)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def suspend(self, request, pk=None):
        """Suspend an accreditation."""
        accreditation = self.get_object()
        reason = request.data.get('reason', '')
        
        if not reason:
            return Response(
                {'error': 'Reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            accreditation = IssuerAccreditationService.suspend_accreditation(
                accreditation=accreditation,
                reason=reason,
                suspended_by=request.user,
            )
            
            serializer = self.get_serializer(accreditation)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def revoke(self, request, pk=None):
        """Revoke an accreditation."""
        accreditation = self.get_object()
        reason = request.data.get('reason', '')
        
        if not reason:
            return Response(
                {'error': 'Reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            accreditation = IssuerAccreditationService.revoke_accreditation(
                accreditation=accreditation,
                reason=reason,
                revoked_by=request.user,
            )
            
            serializer = self.get_serializer(accreditation)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def renew(self, request, pk=None):
        """Renew an accreditation."""
        accreditation = self.get_object()
        valid_until = request.data.get('valid_until')
        
        if not valid_until:
            return Response(
                {'error': 'valid_until is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from dateutil import parser
            valid_until = parser.parse(valid_until)
            
            accreditation = IssuerAccreditationService.renew_accreditation(
                accreditation=accreditation,
                valid_until=valid_until,
                renewed_by=request.user,
            )
            
            serializer = self.get_serializer(accreditation)
            return Response(serializer.data)
        except (ValidationError, ValueError) as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['get'])
    def audit_logs(self, request, pk=None):
        """Get audit logs for an accreditation."""
        accreditation = self.get_object()
        logs = AccreditationAuditLog.objects.filter(
            issuer_accreditation=accreditation
        ).order_by('-created_at')
        
        serializer = AccreditationAuditLogSerializer(logs, many=True)
        return Response(serializer.data)


class CredentialTypeAuthorizationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing credential type authorizations.
    
    Endpoints:
    - GET /api/trust-registry/credential-type-authorizations/ - List
    - POST /api/trust-registry/credential-type-authorizations/ - Create
    - GET /api/trust-registry/credential-type-authorizations/{id}/ - Get
    - POST /api/trust-registry/credential-type-authorizations/{id}/approve/ - Approve
    - POST /api/trust-registry/credential-type-authorizations/{id}/suspend/ - Suspend
    - POST /api/trust-registry/credential-type-authorizations/{id}/revoke/ - Revoke
    """
    
    queryset = CredentialTypeAuthorization.objects.all()
    serializer_class = CredentialTypeAuthorizationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return AuthorizeCredentialTypeSerializer
        return CredentialTypeAuthorizationSerializer
    
    def create(self, request, *args, **kwargs):
        """Create a new credential type authorization."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            issuer_accreditation = IssuerAccreditation.objects.get(
                id=serializer.validated_data['issuer_accreditation_id']
            )
            credential_type = CredentialType.objects.get(
                id=serializer.validated_data['credential_type_id']
            )
            
            authorization = CredentialTypeAuthorizationService.authorize_credential_type(
                issuer_accreditation=issuer_accreditation,
                credential_type=credential_type,
                valid_until=serializer.validated_data['valid_until'],
                max_issuances_per_month=serializer.validated_data.get(
                    'max_issuances_per_month'
                ),
                authorized_by=request.user,
                notes=serializer.validated_data.get('notes', ''),
                metadata=serializer.validated_data.get('metadata', {}),
            )
            
            output_serializer = CredentialTypeAuthorizationSerializer(authorization)
            return Response(
                output_serializer.data,
                status=status.HTTP_201_CREATED
            )
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve a pending authorization."""
        authorization = self.get_object()
        
        try:
            authorization = CredentialTypeAuthorizationService.approve_authorization(
                authorization=authorization,
                approved_by=request.user,
                notes=request.data.get('notes', ''),
            )
            
            serializer = self.get_serializer(authorization)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def suspend(self, request, pk=None):
        """Suspend an authorization."""
        authorization = self.get_object()
        reason = request.data.get('reason', '')
        
        if not reason:
            return Response(
                {'error': 'Reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            authorization = CredentialTypeAuthorizationService.suspend_authorization(
                authorization=authorization,
                reason=reason,
                suspended_by=request.user,
            )
            
            serializer = self.get_serializer(authorization)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def revoke(self, request, pk=None):
        """Revoke an authorization."""
        authorization = self.get_object()
        reason = request.data.get('reason', '')
        
        if not reason:
            return Response(
                {'error': 'Reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            authorization = CredentialTypeAuthorizationService.revoke_authorization(
                authorization=authorization,
                reason=reason,
                revoked_by=request.user,
            )
            
            serializer = self.get_serializer(authorization)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class VerifierAuthorizationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing verifier authorizations.
    
    Endpoints:
    - GET /api/trust-registry/verifier-authorizations/ - List
    - POST /api/trust-registry/verifier-authorizations/ - Create
    - GET /api/trust-registry/verifier-authorizations/{id}/ - Get
    - POST /api/trust-registry/verifier-authorizations/{id}/approve/ - Approve
    - POST /api/trust-registry/verifier-authorizations/{id}/suspend/ - Suspend
    - POST /api/trust-registry/verifier-authorizations/{id}/revoke/ - Revoke
    """
    
    queryset = VerifierAuthorization.objects.all()
    serializer_class = VerifierAuthorizationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return AuthorizeVerifierSerializer
        return VerifierAuthorizationSerializer
    
    def create(self, request, *args, **kwargs):
        """Create a new verifier authorization."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            organization = Organization.objects.get(
                id=serializer.validated_data['organization_id']
            )
            
            authorization = VerifierAuthorizationService.authorize_verifier(
                organization=organization,
                verifier_did=serializer.validated_data['verifier_did'],
                valid_until=serializer.validated_data['valid_until'],
                verification_scope=serializer.validated_data.get(
                    'verification_scope',
                    VerifierAuthorization.VerificationScope.LIMITED
                ),
                max_verifications_per_day=serializer.validated_data.get(
                    'max_verifications_per_day'
                ),
                authorized_by=request.user,
                notes=serializer.validated_data.get('notes', ''),
                metadata=serializer.validated_data.get('metadata', {}),
            )
            
            output_serializer = VerifierAuthorizationSerializer(authorization)
            return Response(
                output_serializer.data,
                status=status.HTTP_201_CREATED
            )
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve a pending authorization."""
        authorization = self.get_object()
        
        try:
            authorization = VerifierAuthorizationService.approve_authorization(
                authorization=authorization,
                approved_by=request.user,
                notes=request.data.get('notes', ''),
            )
            
            serializer = self.get_serializer(authorization)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def suspend(self, request, pk=None):
        """Suspend an authorization."""
        authorization = self.get_object()
        reason = request.data.get('reason', '')
        
        if not reason:
            return Response(
                {'error': 'Reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            authorization = VerifierAuthorizationService.suspend_authorization(
                authorization=authorization,
                reason=reason,
                suspended_by=request.user,
            )
            
            serializer = self.get_serializer(authorization)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def revoke(self, request, pk=None):
        """Revoke an authorization."""
        authorization = self.get_object()
        reason = request.data.get('reason', '')
        
        if not reason:
            return Response(
                {'error': 'Reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            authorization = VerifierAuthorizationService.revoke_authorization(
                authorization=authorization,
                reason=reason,
                revoked_by=request.user,
            )
            
            serializer = self.get_serializer(authorization)
            return Response(serializer.data)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class TrustRegistryQueryViewSet(viewsets.ViewSet):
    """
    ViewSet for querying trust registry information.
    
    Endpoints:
    - GET /api/trust-registry/query/issuer-status/?issuer_did=... - Get issuer status
    - GET /api/trust-registry/query/verifier-status/?verifier_did=... - Get verifier status
    - GET /api/trust-registry/query/can-issue/?issuer_did=...&credential_type_id=... - Check if can issue
    - GET /api/trust-registry/query/accredited-issuers/ - List accredited issuers
    - GET /api/trust-registry/query/authorized-verifiers/ - List authorized verifiers
    """
    
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def issuer_status(self, request):
        """Get issuer status."""
        issuer_did = request.query_params.get('issuer_did')
        
        if not issuer_did:
            return Response(
                {'error': 'issuer_did is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        accreditation = TrustRegistryQueryService.get_issuer_accreditation(issuer_did)
        
        if not accreditation:
            return Response({
                'issuer_did': issuer_did,
                'is_accredited': False,
                'accreditation_status': None,
                'trust_score': 0.0,
                'accreditation_level': None,
                'valid_until': None,
                'authorized_credential_types': [],
            })
        
        # Get authorized credential types
        authorizations = CredentialTypeAuthorization.objects.filter(
            issuer_accreditation=accreditation,
            status=CredentialTypeAuthorization.Status.APPROVED
        )
        
        credential_types = [
            {
                'id': str(auth.credential_type.id),
                'name': auth.credential_type.name,
                'can_issue': auth.can_issue(),
            }
            for auth in authorizations
        ]
        
        return Response({
            'issuer_did': issuer_did,
            'is_accredited': accreditation.is_valid(),
            'accreditation_status': accreditation.status,
            'trust_score': accreditation.trust_score,
            'accreditation_level': accreditation.accreditation_level,
            'valid_until': accreditation.valid_until,
            'authorized_credential_types': credential_types,
        })
    
    @action(detail=False, methods=['get'])
    def verifier_status(self, request):
        """Get verifier status."""
        verifier_did = request.query_params.get('verifier_did')
        
        if not verifier_did:
            return Response(
                {'error': 'verifier_did is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        authorization = TrustRegistryQueryService.get_verifier_authorization(verifier_did)
        
        if not authorization:
            return Response({
                'verifier_did': verifier_did,
                'is_authorized': False,
                'authorization_status': None,
                'verification_scope': None,
                'valid_until': None,
                'verifications_today': None,
                'max_verifications_per_day': None,
            })
        
        return Response({
            'verifier_did': verifier_did,
            'is_authorized': authorization.is_valid(),
            'authorization_status': authorization.status,
            'verification_scope': authorization.verification_scope,
            'valid_until': authorization.valid_until,
            'verifications_today': authorization.verifications_today,
            'max_verifications_per_day': authorization.max_verifications_per_day,
        })
    
    @action(detail=False, methods=['get'])
    def can_issue(self, request):
        """Check if issuer can issue credential type."""
        issuer_did = request.query_params.get('issuer_did')
        credential_type_id = request.query_params.get('credential_type_id')
        
        if not issuer_did or not credential_type_id:
            return Response(
                {'error': 'issuer_did and credential_type_id are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        can_issue = TrustRegistryQueryService.can_issue_credential_type(
            issuer_did=issuer_did,
            credential_type_id=credential_type_id,
        )
        
        return Response({
            'issuer_did': issuer_did,
            'credential_type_id': credential_type_id,
            'can_issue': can_issue,
        })
    
    @action(detail=False, methods=['get'])
    def accredited_issuers(self, request):
        """List accredited issuers."""
        issuers = TrustRegistryQueryService.list_accredited_issuers()
        serializer = IssuerAccreditationSerializer(issuers, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def authorized_verifiers(self, request):
        """List authorized verifiers."""
        verifiers = TrustRegistryQueryService.list_authorized_verifiers()
        serializer = VerifierAuthorizationSerializer(verifiers, many=True)
        return Response(serializer.data)
