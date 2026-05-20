"""
Trust Registry Tests

Comprehensive tests for trust registry models, services, and API endpoints.
"""

import pytest
from datetime import timedelta
from django.utils import timezone
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from rest_framework.test import APIClient
from rest_framework import status

from trust_registry.models import (
    IssuerAccreditation,
    CredentialTypeAuthorization,
    VerifierAuthorization,
    AccreditationAuditLog,
)
from trust_registry.services import (
    IssuerAccreditationService,
    CredentialTypeAuthorizationService,
    VerifierAuthorizationService,
    TrustRegistryQueryService,
)
from organizations.models import Organization, OrganizationType
from credentials.models import CredentialType

User = get_user_model()


class IssuerAccreditationServiceTests(TestCase):
    """Tests for IssuerAccreditationService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.user = User.objects.create_user(
            email='admin@example.com',
            password='testpass123'
        )
        
        self.org_type = OrganizationType.objects.create(
            name='University',
            description='Educational Institution'
        )
        
        self.organization = Organization.objects.create(
            name='Test University',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-uni',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
        
        self.valid_until = timezone.now() + timedelta(days=365)
    
    def test_create_accreditation(self):
        """Test creating an issuer accreditation."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accreditation_type=IssuerAccreditation.AccreditationType.PROVISIONAL,
            accreditation_level=1,
            accredited_by=self.user,
            notes='Test accreditation',
        )
        
        self.assertIsNotNone(accreditation.id)
        self.assertEqual(accreditation.organization, self.organization)
        self.assertEqual(accreditation.status, IssuerAccreditation.Status.PENDING)
        self.assertEqual(accreditation.accreditation_level, 1)
        self.assertEqual(accreditation.trust_score, 0.0)
    
    def test_create_accreditation_duplicate(self):
        """Test creating duplicate accreditation raises error."""
        IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        with self.assertRaises(ValidationError):
            IssuerAccreditationService.create_accreditation(
                organization=self.organization,
                issuer_did='did:web:example.com:issuer:test-uni-2',
                valid_until=self.valid_until,
                accredited_by=self.user,
            )
    
    def test_create_accreditation_invalid_date(self):
        """Test creating accreditation with past date raises error."""
        invalid_date = timezone.now() - timedelta(days=1)
        
        with self.assertRaises(ValidationError):
            IssuerAccreditationService.create_accreditation(
                organization=self.organization,
                issuer_did='did:web:example.com:issuer:test-uni',
                valid_until=invalid_date,
                accredited_by=self.user,
            )
    
    def test_approve_accreditation(self):
        """Test approving a pending accreditation."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        approved = IssuerAccreditationService.approve_accreditation(
            accreditation=accreditation,
            approved_by=self.user,
            notes='Approved',
        )
        
        self.assertEqual(approved.status, IssuerAccreditation.Status.APPROVED)
        self.assertEqual(approved.accredited_by, self.user)
    
    def test_suspend_accreditation(self):
        """Test suspending an accreditation."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        suspended = IssuerAccreditationService.suspend_accreditation(
            accreditation=accreditation,
            reason='Compliance violation',
            suspended_by=self.user,
        )
        
        self.assertEqual(suspended.status, IssuerAccreditation.Status.SUSPENDED)
        self.assertIsNotNone(suspended.suspended_at)
        self.assertEqual(suspended.suspension_reason, 'Compliance violation')
    
    def test_revoke_accreditation(self):
        """Test revoking an accreditation."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        revoked = IssuerAccreditationService.revoke_accreditation(
            accreditation=accreditation,
            reason='Fraud detected',
            revoked_by=self.user,
        )
        
        self.assertEqual(revoked.status, IssuerAccreditation.Status.REVOKED)
        self.assertIsNotNone(revoked.revoked_at)
        self.assertEqual(revoked.revocation_reason, 'Fraud detected')
    
    def test_renew_accreditation(self):
        """Test renewing an accreditation."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        new_valid_until = timezone.now() + timedelta(days=730)
        renewed = IssuerAccreditationService.renew_accreditation(
            accreditation=accreditation,
            valid_until=new_valid_until,
            renewed_by=self.user,
        )
        
        self.assertEqual(renewed.valid_until, new_valid_until)
        self.assertEqual(renewed.status, IssuerAccreditation.Status.APPROVED)
    
    def test_update_trust_score(self):
        """Test updating trust score."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        updated = IssuerAccreditationService.update_trust_score(
            accreditation=accreditation,
            score=0.85,
        )
        
        self.assertEqual(updated.trust_score, 0.85)
    
    def test_update_trust_score_invalid(self):
        """Test updating trust score with invalid value."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        with self.assertRaises(ValidationError):
            IssuerAccreditationService.update_trust_score(
                accreditation=accreditation,
                score=1.5,
            )
    
    def test_accreditation_is_valid(self):
        """Test checking if accreditation is valid."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=self.valid_until,
            accredited_by=self.user,
        )
        
        # Not valid when pending
        self.assertFalse(accreditation.is_valid())
        
        # Valid when approved
        accreditation = IssuerAccreditationService.approve_accreditation(
            accreditation=accreditation,
            approved_by=self.user,
        )
        self.assertTrue(accreditation.is_valid())
    
    def test_accreditation_is_expired(self):
        """Test checking if accreditation is expired."""
        past_date = timezone.now() - timedelta(days=1)
        accreditation = IssuerAccreditation.objects.create(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=past_date,
            status=IssuerAccreditation.Status.APPROVED,
        )
        
        self.assertTrue(accreditation.is_expired())


class CredentialTypeAuthorizationServiceTests(TestCase):
    """Tests for CredentialTypeAuthorizationService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.user = User.objects.create_user(
            email='admin@example.com',
            password='testpass123'
        )
        
        self.org_type = OrganizationType.objects.create(
            name='University',
            description='Educational Institution'
        )
        
        self.organization = Organization.objects.create(
            name='Test University',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-uni',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
        
        self.issuer_accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=timezone.now() + timedelta(days=365),
            accredited_by=self.user,
        )
        
        self.credential_type = CredentialType.objects.create(
            name='University Degree',
            created_by=self.user,
        )
    
    def test_authorize_credential_type(self):
        """Test authorizing a credential type."""
        authorization = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timedelta(days=365),
            max_issuances_per_month=1000,
            authorized_by=self.user,
        )
        
        self.assertIsNotNone(authorization.id)
        self.assertEqual(authorization.status, CredentialTypeAuthorization.Status.PENDING)
        self.assertEqual(authorization.max_issuances_per_month, 1000)
    
    def test_authorize_credential_type_duplicate(self):
        """Test authorizing duplicate credential type raises error."""
        CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timedelta(days=365),
            authorized_by=self.user,
        )
        
        with self.assertRaises(ValidationError):
            CredentialTypeAuthorizationService.authorize_credential_type(
                issuer_accreditation=self.issuer_accreditation,
                credential_type=self.credential_type,
                valid_until=timezone.now() + timedelta(days=365),
                authorized_by=self.user,
            )
    
    def test_approve_authorization(self):
        """Test approving an authorization."""
        authorization = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timedelta(days=365),
            authorized_by=self.user,
        )
        
        approved = CredentialTypeAuthorizationService.approve_authorization(
            authorization=authorization,
            approved_by=self.user,
        )
        
        self.assertEqual(approved.status, CredentialTypeAuthorization.Status.APPROVED)
    
    def test_increment_issuance_count(self):
        """Test incrementing issuance count."""
        authorization = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timedelta(days=365),
            max_issuances_per_month=2,
            authorized_by=self.user,
        )
        
        # Approve first
        authorization = CredentialTypeAuthorizationService.approve_authorization(
            authorization=authorization,
            approved_by=self.user,
        )
        
        # Increment count
        updated = CredentialTypeAuthorizationService.increment_issuance_count(
            authorization=authorization,
        )
        
        self.assertEqual(updated.issuances_this_month, 1)
        self.assertEqual(updated.total_issuances, 1)


class VerifierAuthorizationServiceTests(TestCase):
    """Tests for VerifierAuthorizationService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.user = User.objects.create_user(
            email='admin@example.com',
            password='testpass123'
        )
        
        self.org_type = OrganizationType.objects.create(
            name='Bank',
            description='Financial Institution'
        )
        
        self.organization = Organization.objects.create(
            name='Test Bank',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-bank',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
    
    def test_authorize_verifier(self):
        """Test authorizing a verifier."""
        authorization = VerifierAuthorizationService.authorize_verifier(
            organization=self.organization,
            verifier_did='did:web:example.com:verifier:test-bank',
            valid_until=timezone.now() + timedelta(days=365),
            verification_scope=VerifierAuthorization.VerificationScope.LIMITED,
            max_verifications_per_day=1000,
            authorized_by=self.user,
        )
        
        self.assertIsNotNone(authorization.id)
        self.assertEqual(authorization.status, VerifierAuthorization.Status.PENDING)
        self.assertEqual(authorization.max_verifications_per_day, 1000)
    
    def test_approve_authorization(self):
        """Test approving a verifier authorization."""
        authorization = VerifierAuthorizationService.authorize_verifier(
            organization=self.organization,
            verifier_did='did:web:example.com:verifier:test-bank',
            valid_until=timezone.now() + timedelta(days=365),
            authorized_by=self.user,
        )
        
        approved = VerifierAuthorizationService.approve_authorization(
            authorization=authorization,
            approved_by=self.user,
        )
        
        self.assertEqual(approved.status, VerifierAuthorization.Status.APPROVED)
    
    def test_increment_verification_count(self):
        """Test incrementing verification count."""
        authorization = VerifierAuthorizationService.authorize_verifier(
            organization=self.organization,
            verifier_did='did:web:example.com:verifier:test-bank',
            valid_until=timezone.now() + timedelta(days=365),
            max_verifications_per_day=2,
            authorized_by=self.user,
        )
        
        # Approve first
        authorization = VerifierAuthorizationService.approve_authorization(
            authorization=authorization,
            approved_by=self.user,
        )
        
        # Increment count
        updated = VerifierAuthorizationService.increment_verification_count(
            authorization=authorization,
        )
        
        self.assertEqual(updated.verifications_today, 1)
        self.assertEqual(updated.total_verifications, 1)


class TrustRegistryQueryServiceTests(TestCase):
    """Tests for TrustRegistryQueryService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.user = User.objects.create_user(
            email='admin@example.com',
            password='testpass123'
        )
        
        self.org_type = OrganizationType.objects.create(
            name='University',
            description='Educational Institution'
        )
        
        self.organization = Organization.objects.create(
            name='Test University',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-uni',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
        
        self.issuer_accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=timezone.now() + timedelta(days=365),
            accredited_by=self.user,
        )
        
        # Approve accreditation
        self.issuer_accreditation = IssuerAccreditationService.approve_accreditation(
            accreditation=self.issuer_accreditation,
            approved_by=self.user,
        )
        
        self.credential_type = CredentialType.objects.create(
            name='University Degree',
            created_by=self.user,
        )
    
    def test_get_issuer_accreditation(self):
        """Test getting issuer accreditation by DID."""
        accreditation = TrustRegistryQueryService.get_issuer_accreditation(
            issuer_did='did:web:example.com:issuer:test-uni'
        )
        
        self.assertIsNotNone(accreditation)
        self.assertEqual(accreditation.issuer_did, 'did:web:example.com:issuer:test-uni')
    
    def test_is_issuer_accredited(self):
        """Test checking if issuer is accredited."""
        is_accredited = TrustRegistryQueryService.is_issuer_accredited(
            issuer_did='did:web:example.com:issuer:test-uni'
        )
        
        self.assertTrue(is_accredited)
    
    def test_can_issue_credential_type(self):
        """Test checking if issuer can issue credential type."""
        # Authorize credential type
        authorization = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timedelta(days=365),
            authorized_by=self.user,
        )
        
        # Approve authorization
        CredentialTypeAuthorizationService.approve_authorization(
            authorization=authorization,
            approved_by=self.user,
        )
        
        can_issue = TrustRegistryQueryService.can_issue_credential_type(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type_id=str(self.credential_type.id),
        )
        
        self.assertTrue(can_issue)
    
    def test_list_accredited_issuers(self):
        """Test listing accredited issuers."""
        issuers = TrustRegistryQueryService.list_accredited_issuers()
        
        self.assertEqual(len(issuers), 1)
        self.assertEqual(issuers[0].issuer_did, 'did:web:example.com:issuer:test-uni')


class TrustRegistryAPITests(TestCase):
    """Tests for Trust Registry API endpoints."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.client = APIClient()
        
        self.user = User.objects.create_user(
            email='admin@example.com',
            password='testpass123'
        )
        
        self.client.force_authenticate(user=self.user)
        
        self.org_type = OrganizationType.objects.create(
            name='University',
            description='Educational Institution'
        )
        
        self.organization = Organization.objects.create(
            name='Test University',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-uni',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
    
    def test_create_issuer_accreditation(self):
        """Test creating issuer accreditation via API."""
        data = {
            'organization_id': str(self.organization.id),
            'issuer_did': 'did:web:example.com:issuer:test-uni',
            'valid_until': (timezone.now() + timedelta(days=365)).isoformat(),
            'accreditation_type': 'provisional',
            'accreditation_level': 1,
            'notes': 'Test accreditation',
        }
        
        response = self.client.post(
            '/api/trust-registry/issuer-accreditations/',
            data,
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'pending')
    
    def test_list_issuer_accreditations(self):
        """Test listing issuer accreditations via API."""
        IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=timezone.now() + timedelta(days=365),
            accredited_by=self.user,
        )
        
        response = self.client.get('/api/trust-registry/issuer-accreditations/')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Response may be paginated, so check if results exist
        if isinstance(response.data, dict) and 'results' in response.data:
            self.assertGreaterEqual(len(response.data['results']), 1)
        else:
            self.assertGreaterEqual(len(response.data), 1)
    
    def test_approve_issuer_accreditation(self):
        """Test approving issuer accreditation via API."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=timezone.now() + timedelta(days=365),
            accredited_by=self.user,
        )
        
        response = self.client.post(
            f'/api/trust-registry/issuer-accreditations/{accreditation.id}/approve/',
            {'notes': 'Approved'},
            format='json'
        )
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'approved')
    
    def test_query_issuer_status(self):
        """Test querying issuer status via API."""
        accreditation = IssuerAccreditationService.create_accreditation(
            organization=self.organization,
            issuer_did='did:web:example.com:issuer:test-uni',
            valid_until=timezone.now() + timedelta(days=365),
            accredited_by=self.user,
        )
        
        # Approve accreditation
        IssuerAccreditationService.approve_accreditation(
            accreditation=accreditation,
            approved_by=self.user,
        )
        
        response = self.client.get(
            '/api/trust-registry/query/issuer_status/',
            {'issuer_did': 'did:web:example.com:issuer:test-uni'}
        )
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['is_accredited'])


# Run tests with: python manage.py test tests.test_trust_registry
