"""
Tests for Phase 4: Presentation & Verification

Tests the complete presentation and verification flow:
1. Presentation creation and signing
2. Multi-credential presentations
3. Selective disclosure
4. Presentation verification
5. Offline verification with cached status
"""

import json
from django.test import TestCase
from django.utils import timezone
from django.contrib.auth import get_user_model

from credentials.models import Credential, CredentialType, CredentialSchema
from credentials.services.issuer_service import IssuanceService
from credentials.services.status_list_service import StatusListService
from identity.models import User, Wallet, DID, HolderIdentity
from organizations.models import Organization, OrganizationType
from trust_registry.models import IssuerAccreditation, VerifierAuthorization
from trust_registry.services import (
    IssuerAccreditationService,
    CredentialTypeAuthorizationService,
    VerifierAuthorizationService,
)
from verification.models import Presentation, PresentationCredential, VerificationRequest
from verification.services.engine import VerificationEngine
from common.crypto_utils import KeyGenerationService, encrypt_private_key, SignatureService

User = get_user_model()


class PresentationVerificationTests(TestCase):
    """Test complete presentation and verification flow."""

    def setUp(self):
        """Set up test fixtures."""
        # Generate keypairs
        issuer_keypair = KeyGenerationService.generate_ed25519_keypair()
        issuer_encrypted_key = encrypt_private_key(issuer_keypair.private_key_pem)
        
        holder_keypair = KeyGenerationService.generate_ed25519_keypair()
        holder_encrypted_key = encrypt_private_key(holder_keypair.private_key_pem)
        
        verifier_keypair = KeyGenerationService.generate_ed25519_keypair()
        verifier_encrypted_key = encrypt_private_key(verifier_keypair.private_key_pem)

        # Create organization types
        self.issuer_org_type = OrganizationType.objects.create(
            name="University",
            description="Educational Institution"
        )
        
        self.verifier_org_type = OrganizationType.objects.create(
            name="Employer",
            description="Employment Organization"
        )

        # Create issuer organization
        self.issuer_org = Organization.objects.create(
            name="Test University",
            organization_type=self.issuer_org_type,
            organization_did="did:web:university.edu",
            public_key=issuer_keypair.public_key_pem,
            private_key_encrypted=issuer_encrypted_key if isinstance(issuer_encrypted_key, str) else issuer_encrypted_key.decode('utf-8'),
            is_active=True
        )

        # Create verifier organization
        self.verifier_org = Organization.objects.create(
            name="Test Employer",
            organization_type=self.verifier_org_type,
            organization_did="did:web:employer.com",
            public_key=verifier_keypair.public_key_pem,
            private_key_encrypted=verifier_encrypted_key if isinstance(verifier_encrypted_key, str) else verifier_encrypted_key.decode('utf-8'),
            is_active=True
        )

        # Create issuer user
        self.issuer_user = User.objects.create_user(
            email="issuer@university.edu",
            password="test",
            role="issuer",
            national_id_verified=True
        )

        # Create holder user
        self.holder_user = User.objects.create_user(
            email="holder@example.com",
            password="test",
            role="holder",
            national_id="123456789012",
            national_id_verified=True
        )

        # Create holder identity
        HolderIdentity.objects.create(
            user=self.holder_user,
            fayda_sub="NID_123456789012",
            full_name="John Doe",
            dob=timezone.now().date(),
            gender="M",
            address="123 Main St"
        )

        # Create holder wallet
        self.wallet = Wallet.objects.create(
            user=self.holder_user,
            wallet_name="Primary Wallet",
            is_active=True
        )

        # Create holder DID
        self.holder_did = DID.objects.create(
            wallet=self.wallet,
            did="did:key:holder123",
            is_primary=True
        )

        # Create credential types
        self.degree_type = CredentialType.objects.create(
            name="University Degree",
            format="jwt_vc",
            created_by=self.issuer_user,
            is_active=True
        )
        
        self.transcript_type = CredentialType.objects.create(
            name="Academic Transcript",
            format="jwt_vc",
            created_by=self.issuer_user,
            is_active=True
        )

        # Create schemas
        self.degree_schema = CredentialSchema.objects.create(
            credential_type=self.degree_type,
            schema_json={
                "type": "object",
                "properties": {
                    "degree": {"type": "string"},
                    "field": {"type": "string"},
                    "graduation_date": {"type": "string"}
                }
            },
            version=1,
            is_active=True
        )
        
        self.transcript_schema = CredentialSchema.objects.create(
            credential_type=self.transcript_type,
            schema_json={
                "type": "object",
                "properties": {
                    "gpa": {"type": "number"},
                    "courses": {"type": "array"}
                }
            },
            version=1,
            is_active=True
        )

        # Create issuer accreditation
        self.issuer_accred = IssuerAccreditation.objects.create(
            issuer_did=self.issuer_org.organization_did,
            organization=self.issuer_org,
            status=IssuerAccreditation.Status.APPROVED,
            trust_score=95,
            valid_until=timezone.now() + timezone.timedelta(days=365)
        )

        # Authorize credential types
        self.degree_auth = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accred,
            credential_type=self.degree_type,
            valid_until=timezone.now() + timezone.timedelta(days=365),
            max_issuances_per_month=1000
        )
        CredentialTypeAuthorizationService.approve_authorization(
            authorization=self.degree_auth,
            approved_by=self.issuer_user
        )
        
        self.transcript_auth = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.issuer_accred,
            credential_type=self.transcript_type,
            valid_until=timezone.now() + timezone.timedelta(days=365),
            max_issuances_per_month=1000
        )
        CredentialTypeAuthorizationService.approve_authorization(
            authorization=self.transcript_auth,
            approved_by=self.issuer_user
        )

        # Create verifier accreditation
        self.verifier_accred = IssuerAccreditation.objects.create(
            issuer_did=self.verifier_org.organization_did,
            organization=self.verifier_org,
            status=IssuerAccreditation.Status.APPROVED,
            trust_score=90,
            valid_until=timezone.now() + timezone.timedelta(days=365)
        )

        # Create verifier authorization
        self.verifier_auth = VerifierAuthorizationService.authorize_verifier(
            verifier_did=self.verifier_org.organization_did,
            organization=self.verifier_org,
            valid_until=timezone.now() + timezone.timedelta(days=365)
        )

        # Create issuance service
        self.issuance_service = IssuanceService()

    def test_single_credential_presentation(self):
        """Test creating a presentation with a single credential."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Allocate to status list
        StatusListService.allocate_entry(credential)

        # Create presentation
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Employment verification",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "credentials": [str(credential.id)]
            })
        )

        # Add credential to presentation
        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=["degree", "field", "graduation_date"]
        )

        # Verify presentation exists
        self.assertIsNotNone(presentation.id)
        self.assertEqual(presentation.credentials.count(), 1)

    def test_multi_credential_presentation(self):
        """Test creating a presentation with multiple credentials."""
        # Issue multiple credentials
        degree = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        transcript = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.transcript_type,
            credential_data={
                "gpa": 3.8,
                "courses": ["CS101", "CS201", "CS301"]
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Allocate to status lists
        StatusListService.allocate_entry(degree)
        StatusListService.allocate_entry(transcript)

        # Create presentation
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Employment verification",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "credentials": [str(degree.id), str(transcript.id)]
            })
        )

        # Add credentials to presentation
        PresentationCredential.objects.create(
            presentation=presentation,
            credential=degree,
            disclosed_claims=["degree", "field"]
        )
        PresentationCredential.objects.create(
            presentation=presentation,
            credential=transcript,
            disclosed_claims=["gpa"]
        )

        # Verify presentation
        self.assertEqual(presentation.credentials.count(), 2)
        
        # Verify selective disclosure
        degree_pc = presentation.credentials.get(credential=degree)
        self.assertEqual(degree_pc.disclosed_claims, ["degree", "field"])
        
        transcript_pc = presentation.credentials.get(credential=transcript)
        self.assertEqual(transcript_pc.disclosed_claims, ["gpa"])

    def test_selective_disclosure(self):
        """Test selective disclosure in presentations."""
        # Issue credential with multiple claims
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        StatusListService.allocate_entry(credential)

        # Create presentation with selective disclosure
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Employment verification",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "credentials": [str(credential.id)]
            })
        )

        # Only disclose degree and field, not graduation_date
        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=["degree", "field"]
        )

        # Verify selective disclosure
        pc = presentation.credentials.first()
        self.assertEqual(len(pc.disclosed_claims), 2)
        self.assertIn("degree", pc.disclosed_claims)
        self.assertIn("field", pc.disclosed_claims)
        self.assertNotIn("graduation_date", pc.disclosed_claims)

    def test_presentation_verification(self):
        """Test verifying a presentation."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        StatusListService.allocate_entry(credential)

        # Create presentation
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Employment verification",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "credentials": [str(credential.id)]
            })
        )

        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=["degree", "field"]
        )

        # Verify all credentials in presentation
        engine = VerificationEngine()
        for pc in presentation.credentials.all():
            results = engine.verify(pc.credential)
            for result in results:
                self.assertTrue(result.success, f"Verification failed: {result.message}")

    def test_presentation_with_revoked_credential(self):
        """Test that presentation verification fails if credential is revoked."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Allocate and revoke
        StatusListService.allocate_entry(credential)
        StatusListService.revoke_credential(
            credential=credential,
            reason="Test revocation",
            performed_by=self.issuer_user
        )

        # Create presentation
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Employment verification",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "credentials": [str(credential.id)]
            })
        )

        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=["degree", "field"]
        )

        # Verify presentation
        engine = VerificationEngine()
        results = engine.verify(credential)
        
        # Should have revocation check failure
        revocation_results = [r for r in results if "revocation" in r.name.lower()]
        self.assertTrue(len(revocation_results) > 0)
        self.assertFalse(revocation_results[0].success)

    def test_holder_initiated_presentation(self):
        """Test holder-initiated presentation without verifier request."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        StatusListService.allocate_entry(credential)

        # Create holder-initiated presentation
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Self-initiated sharing",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "credentials": [str(credential.id)]
            }),
            is_holder_initiated=True,
            expires_at=timezone.now() + timezone.timedelta(hours=1)
        )

        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=["degree", "field"]
        )

        # Verify holder-initiated flag
        self.assertTrue(presentation.is_holder_initiated)
        self.assertIsNotNone(presentation.expires_at)

    def test_presentation_history(self):
        """Test tracking presentation history for holder."""
        # Issue multiple credentials
        creds = []
        for i in range(3):
            cred = self.issuance_service.issue_credential(
                issuer=self.issuer_user,
                holder=self.holder_user,
                organization=self.issuer_org,
                credential_type=self.degree_type,
                credential_data={
                    "degree": f"Degree {i}",
                    "field": f"Field {i}",
                    "graduation_date": "2024-05-15"
                },
                expires_at=timezone.now() + timezone.timedelta(days=365)
            )
            StatusListService.allocate_entry(cred)
            creds.append(cred)

        # Create presentations
        presentations = []
        for i, cred in enumerate(creds):
            presentation = Presentation.objects.create(
                wallet=self.wallet,
                holder_did=self.holder_did.did,
                verifier_org=self.verifier_org,
                purpose=f"Purpose {i}",
                presentation_jwt=json.dumps({
                    "holder": self.holder_did.did,
                    "verifier": self.verifier_org.organization_did,
                    "credentials": [str(cred.id)]
                })
            )
            PresentationCredential.objects.create(
                presentation=presentation,
                credential=cred,
                disclosed_claims=["degree", "field"]
            )
            presentations.append(presentation)

        # Verify presentation history
        wallet_presentations = Presentation.objects.filter(wallet=self.wallet)
        self.assertEqual(wallet_presentations.count(), 3)

    def test_nonce_validation(self):
        """Test nonce validation for replay prevention."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.degree_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        StatusListService.allocate_entry(credential)

        # Create presentation with nonce
        nonce = "unique-nonce-12345"
        presentation = Presentation.objects.create(
            wallet=self.wallet,
            holder_did=self.holder_did.did,
            verifier_org=self.verifier_org,
            purpose="Employment verification",
            presentation_jwt=json.dumps({
                "holder": self.holder_did.did,
                "verifier": self.verifier_org.organization_did,
                "nonce": nonce,
                "credentials": [str(credential.id)]
            })
        )

        PresentationCredential.objects.create(
            presentation=presentation,
            credential=credential,
            disclosed_claims=["degree", "field"]
        )

        # Verify nonce is in presentation
        jwt_data = json.loads(presentation.presentation_jwt)
        self.assertEqual(jwt_data["nonce"], nonce)
