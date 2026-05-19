"""
Tests for Phase 3: Credential Lifecycle - Signing and Verification with Trust Chain

Tests the complete credential lifecycle:
1. Credential issuance with signing
2. Credential storage with wallet binding
3. Credential verification with trust chain (issuer accreditation, revocation checks)
4. Credential revocation with status list updates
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
from trust_registry.models import IssuerAccreditation, CredentialTypeAuthorization
from trust_registry.services import IssuerAccreditationService, CredentialTypeAuthorizationService
from verification.services.engine import VerificationEngine
from common.crypto_utils import KeyGenerationService, encrypt_private_key, SignatureService

User = get_user_model()


class CredentialLifecycleTests(TestCase):
    """Test complete credential lifecycle with signing and verification."""

    def setUp(self):
        """Set up test fixtures."""
        # Generate keypairs
        issuer_keypair = KeyGenerationService.generate_ed25519_keypair()
        issuer_encrypted_key = encrypt_private_key(issuer_keypair.private_key_pem)

        # Create organization type
        self.org_type = OrganizationType.objects.create(
            name="University",
            description="Educational Institution"
        )

        # Create issuer organization
        self.issuer_org = Organization.objects.create(
            name="Test University",
            organization_type=self.org_type,
            organization_did="did:web:university.edu",
            public_key=issuer_keypair.public_key_pem,
            private_key_encrypted=issuer_encrypted_key if isinstance(issuer_encrypted_key, str) else issuer_encrypted_key.decode('utf-8'),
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

        # Create credential type
        self.credential_type = CredentialType.objects.create(
            name="University Degree",
            format="jwt_vc",
            created_by=self.issuer_user,
            is_active=True
        )

        # Create credential schema
        self.schema = CredentialSchema.objects.create(
            credential_type=self.credential_type,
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

        # Create issuer accreditation
        self.accreditation = IssuerAccreditation.objects.create(
            issuer_did=self.issuer_org.organization_did,
            organization=self.issuer_org,
            status=IssuerAccreditation.Status.APPROVED,
            trust_score=95,
            valid_until=timezone.now() + timezone.timedelta(days=365)
        )

        # Create credential type authorization
        self.auth = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=self.accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timezone.timedelta(days=365),
            max_issuances_per_month=1000
        )
        
        # Approve the authorization
        CredentialTypeAuthorizationService.approve_authorization(
            authorization=self.auth,
            approved_by=self.issuer_user
        )

        # Create issuance service
        self.issuance_service = IssuanceService()

    def test_credential_issuance_with_signing(self):
        """Test that credentials are signed during issuance."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Verify credential is created
        self.assertIsNotNone(credential.id)
        self.assertEqual(credential.status, Credential.Status.ACTIVE)

        # Verify credential JWT is signed
        self.assertIsNotNone(credential.credential_jwt)
        jwt_data = json.loads(credential.credential_jwt)
        self.assertIn("payload", jwt_data)
        self.assertIn("signature", jwt_data)

        # Verify payload contains expected fields
        payload = jwt_data["payload"]
        self.assertEqual(payload["issuer"], self.issuer_org.organization_did)
        self.assertEqual(payload["credentialSubject"]["id"], self.holder_did.did)
        self.assertIn("University Degree", payload["type"])

    def test_credential_binding_to_wallet(self):
        """Test that credentials are bound to holder's wallet."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Verify credential is bound to wallet
        self.assertIsNotNone(credential.wallet)
        self.assertEqual(credential.wallet.id, self.wallet.id)

        # Verify credential is queryable by wallet
        wallet_creds = Credential.objects.by_wallet(self.wallet.id)
        self.assertEqual(wallet_creds.count(), 1)
        self.assertEqual(wallet_creds.first().id, credential.id)

    def test_credential_revocation_with_status_list(self):
        """Test credential revocation using status lists."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Allocate credential to status list
        entry = StatusListService.allocate_entry(credential)
        self.assertIsNotNone(entry.id)
        self.assertFalse(StatusListService.is_revoked(credential))

        # Revoke credential
        event = StatusListService.revoke_credential(
            credential=credential,
            reason="Test revocation",
            performed_by=self.issuer_user
        )

        # Verify credential is revoked
        self.assertTrue(StatusListService.is_revoked(credential))
        credential.refresh_from_db()
        self.assertEqual(credential.status, Credential.Status.REVOKED)

    def test_credential_verification_with_trust_chain(self):
        """Test credential verification with full trust chain."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Allocate to status list (not revoked)
        StatusListService.allocate_entry(credential)

        # Verify credential
        engine = VerificationEngine()
        results = engine.verify(credential)

        # Verify all checks pass
        self.assertTrue(len(results) > 0)
        for result in results:
            self.assertTrue(result.success, f"Verification failed: {result.message}")

    def test_credential_verification_fails_for_revoked(self):
        """Test that verification fails for revoked credentials."""
        # Issue credential
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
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

        # Verify credential
        engine = VerificationEngine()
        results = engine.verify(credential)

        # Verify revocation check fails
        revocation_results = [r for r in results if "revocation" in r.name.lower()]
        self.assertTrue(len(revocation_results) > 0)
        self.assertFalse(revocation_results[0].success)

    def test_credential_verification_fails_for_unapproved_issuer(self):
        """Test that verification fails if issuer is not accredited."""
        # Create unapproved issuer
        unapproved_keypair = KeyGenerationService.generate_ed25519_keypair()
        unapproved_encrypted_key = encrypt_private_key(unapproved_keypair.private_key_pem)

        unapproved_org = Organization.objects.create(
            name="Unapproved University",
            organization_type=self.org_type,
            organization_did="did:web:unapproved.edu",
            public_key=unapproved_keypair.public_key_pem,
            private_key_encrypted=unapproved_encrypted_key if isinstance(unapproved_encrypted_key, str) else unapproved_encrypted_key.decode('utf-8'),
            is_active=True
        )

        # Issue credential from unapproved issuer
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=unapproved_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Allocate to status list
        StatusListService.allocate_entry(credential)

        # Verify credential
        engine = VerificationEngine()
        results = engine.verify(credential)

        # Verify issuer status check fails
        issuer_results = [r for r in results if "issuer" in r.name.lower()]
        if issuer_results:
            self.assertFalse(issuer_results[0].success)

    def test_credential_verification_fails_for_expired(self):
        """Test that verification fails for expired credentials."""
        # Issue credential that expires immediately
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() - timezone.timedelta(days=1)  # Already expired
        )

        # Allocate to status list
        StatusListService.allocate_entry(credential)

        # Verify credential
        engine = VerificationEngine()
        results = engine.verify(credential)

        # Verify expiry check fails
        expiry_results = [r for r in results if "expir" in r.name.lower()]
        if expiry_results:
            self.assertFalse(expiry_results[0].success)

    def test_multiple_credentials_in_wallet(self):
        """Test managing multiple credentials in a wallet."""
        # Issue multiple credentials
        creds = []
        for i in range(3):
            cred = self.issuance_service.issue_credential(
                issuer=self.issuer_user,
                holder=self.holder_user,
                organization=self.issuer_org,
                credential_type=self.credential_type,
                credential_data={
                    "degree": f"Degree {i}",
                    "field": f"Field {i}",
                    "graduation_date": "2024-05-15"
                },
                expires_at=timezone.now() + timezone.timedelta(days=365)
            )
            creds.append(cred)

        # Verify all credentials are in wallet
        wallet_creds = Credential.objects.by_wallet(self.wallet.id)
        self.assertEqual(wallet_creds.count(), 3)

        # Revoke one credential
        StatusListService.allocate_entry(creds[0])
        StatusListService.revoke_credential(
            credential=creds[0],
            reason="Test",
            performed_by=self.issuer_user
        )

        # Verify active credentials
        active_creds = Credential.objects.by_wallet_and_status(
            self.wallet.id,
            Credential.Status.ACTIVE
        )
        self.assertEqual(active_creds.count(), 2)

        # Verify revoked credentials
        revoked_creds = Credential.objects.by_wallet_and_status(
            self.wallet.id,
            Credential.Status.REVOKED
        )
        self.assertEqual(revoked_creds.count(), 1)

    def test_credential_immutability(self):
        """Test that signed credentials cannot be modified."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        original_jwt = credential.credential_jwt

        # Try to modify JWT
        credential.credential_jwt = "modified_jwt"
        with self.assertRaises(ValueError):
            credential.save()

        # Verify JWT is unchanged
        credential.refresh_from_db()
        self.assertEqual(credential.credential_jwt, original_jwt)

    def test_credential_signature_verification(self):
        """Test that credential signatures can be verified."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer_user,
            holder=self.holder_user,
            organization=self.issuer_org,
            credential_type=self.credential_type,
            credential_data={
                "degree": "Bachelor of Science",
                "field": "Computer Science",
                "graduation_date": "2024-05-15"
            },
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )

        # Parse JWT
        jwt_data = json.loads(credential.credential_jwt)
        payload = jwt_data["payload"]
        signature = jwt_data["signature"]

        # Verify signature using issuer's public key
        is_valid = SignatureService.verify_signature(payload, signature, self.issuer_org.public_key)
        self.assertTrue(is_valid)
