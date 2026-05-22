"""
Tests for credential-wallet binding functionality.
"""
import pytest
from django.test import TestCase
from django.utils import timezone
from uuid import uuid4

from credentials.models.credentials import Credential
from credentials.services.issuer_service import IssuanceService
from identity.models import User, Wallet, DID, HolderIdentity
from organizations.models import Organization, OrganizationType
from credentials.models.types import CredentialType, CredentialSchema
from common.crypto_utils import KeyGenerationService, encrypt_private_key
from trust_registry.models import IssuerAccreditation
from trust_registry.services import (
    IssuerAccreditationService,
    CredentialTypeAuthorizationService,
)


class CredentialWalletBindingTests(TestCase):
    """Test suite for explicit wallet binding on credentials."""

    def setUp(self):
        """Set up test fixtures."""
        # Generate a proper keypair for the organization
        keypair = KeyGenerationService.generate_ed25519_keypair()
        encrypted_private_key = encrypt_private_key(keypair.private_key_pem)
        
        # Create organization type
        self.org_type = OrganizationType.objects.create(
            name="Government",
            description="Government organization"
        )
        
        # Create organization
        self.organization = Organization.objects.create(
            name="National ID Authority",
            organization_type=self.org_type,
            organization_did="did:web:nid.gov",
            public_key=keypair.public_key_pem,
            private_key_encrypted=(
                encrypted_private_key
                if isinstance(encrypted_private_key, str)
                else encrypted_private_key.decode('utf-8')
            ),
            is_active=True
        )
        
        # Create issuer user
        self.issuer = User.objects.create_user(
            email="issuer@nid.gov",
            password="test",
            role="issuer",
            national_id_verified=True
        )
        
        # Create holder user
        self.holder = User.objects.create_user(
            email="holder@example.com",
            password="test",
            role="holder",
            national_id="123456789012",
            national_id_verified=True
        )
        
        # Create holder identity profile
        HolderIdentity.objects.create(
            user=self.holder,
            fayda_sub="NID_123456789012",
            full_name="John Doe",
            dob=timezone.now().date(),
            gender="M",
            address="123 Main St"
        )
        
        # Create holder wallet
        self.wallet = Wallet.objects.create(
            user=self.holder,
            wallet_name="Primary Wallet",
            is_active=True
        )
        
        # Create holder DID
        self.did = DID.objects.create(
            wallet=self.wallet,
            did="did:key:holder123",
            is_primary=True
        )
        
        # Create credential type
        self.credential_type = CredentialType.objects.create(
            name="National ID",
            format="jwt_vc",
            created_by=self.issuer,
            is_active=True
        )
        
        # Create credential schema
        from credentials.models.types import CredentialSchema
        accreditation = IssuerAccreditation.objects.create(
            issuer_did=self.organization.organization_did,
            organization=self.organization,
            status=IssuerAccreditation.Status.APPROVED,
            trust_score=90,
            valid_until=timezone.now() + timezone.timedelta(days=365),
        )
        auth = CredentialTypeAuthorizationService.authorize_credential_type(
            issuer_accreditation=accreditation,
            credential_type=self.credential_type,
            valid_until=timezone.now() + timezone.timedelta(days=365),
        )
        CredentialTypeAuthorizationService.approve_authorization(
            authorization=auth,
            approved_by=self.issuer,
        )

        self.schema = CredentialSchema.objects.create(
            credential_type=self.credential_type,
            schema_json={
                "type": "object",
                "properties": {
                    "test_claim": {"type": "string"},
                    "claim": {"type": "string"}
                }
            },
            version=1,
            is_active=True
        )
        
        # Create issuance service
        self.issuance_service = IssuanceService()

    def test_credential_binding_to_wallet_on_issuance(self):
        """Test that credentials are bound to wallet during issuance."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"test_claim": "test_value"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        # Verify credential is bound to wallet
        self.assertIsNotNone(credential.wallet)
        self.assertEqual(credential.wallet.id, self.wallet.id)

    def test_credential_query_by_wallet(self):
        """Test querying credentials by wallet_id."""
        # Create two credentials
        cred1 = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "value1"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        # Create another holder and wallet
        holder2 = User.objects.create_user(
            email="holder2@example.com",
            password="test",
            role="holder",
            national_id="987654321098",
            national_id_verified=True
        )
        
        # Create holder2 identity profile
        HolderIdentity.objects.create(
            user=holder2,
            fayda_sub="NID_987654321098",
            full_name="Jane Smith",
            dob=timezone.now().date(),
            gender="F",
            address="456 Oak Ave"
        )
        wallet2 = Wallet.objects.create(
            user=holder2,
            wallet_name="Wallet 2",
            is_active=True
        )
        DID.objects.create(
            wallet=wallet2,
            did="did:key:holder456",
            is_primary=True
        )
        
        cred2 = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=holder2,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "value2"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        # Query by wallet
        wallet1_creds = Credential.objects.by_wallet(self.wallet.id)
        self.assertEqual(wallet1_creds.count(), 1)
        self.assertEqual(wallet1_creds.first().id, cred1.id)
        
        wallet2_creds = Credential.objects.by_wallet(wallet2.id)
        self.assertEqual(wallet2_creds.count(), 1)
        self.assertEqual(wallet2_creds.first().id, cred2.id)

    def test_credential_query_by_wallet_and_status(self):
        """Test querying credentials by wallet and status."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "value"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        # Query active credentials
        active_creds = Credential.objects.by_wallet_and_status(
            self.wallet.id, 
            Credential.Status.ACTIVE
        )
        self.assertEqual(active_creds.count(), 1)
        
        # Revoke credential
        credential.status = Credential.Status.REVOKED
        credential.save()
        
        # Query should return 0 active credentials
        active_creds = Credential.objects.by_wallet_and_status(
            self.wallet.id,
            Credential.Status.ACTIVE
        )
        self.assertEqual(active_creds.count(), 0)
        
        # Query revoked credentials
        revoked_creds = Credential.objects.by_wallet_and_status(
            self.wallet.id,
            Credential.Status.REVOKED
        )
        self.assertEqual(revoked_creds.count(), 1)

    def test_wallet_cascade_delete_removes_credentials(self):
        """Test that deleting a wallet cascades to delete its credentials."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "value"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        credential_id = credential.id
        wallet_id = self.wallet.id
        
        # Verify credential exists
        self.assertTrue(Credential.objects.filter(id=credential_id).exists())
        
        # Delete wallet
        self.wallet.delete()
        
        # Verify credential is also deleted
        self.assertFalse(Credential.objects.filter(id=credential_id).exists())

    def test_credential_immutability_preserved(self):
        """Test that credential JWT immutability is preserved with wallet binding."""
        credential = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "value"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        original_jwt = credential.credential_jwt
        
        # Try to modify JWT (should raise error)
        credential.credential_jwt = "modified_jwt"
        with self.assertRaises(ValueError) as context:
            credential.save()
        
        self.assertIn("cannot be modified", str(context.exception))
        
        # Verify JWT is unchanged
        credential.refresh_from_db()
        self.assertEqual(credential.credential_jwt, original_jwt)

    def test_active_credentials_for_wallet(self):
        """Test querying only active credentials for a wallet."""
        # Create multiple credentials with different statuses
        cred_active = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "active"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        
        cred_revoked = self.issuance_service.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "revoked"},
            expires_at=timezone.now() + timezone.timedelta(days=365)
        )
        cred_revoked.status = Credential.Status.REVOKED
        cred_revoked.save()
        
        # Query active credentials
        active_creds = Credential.objects.active_for_wallet(self.wallet.id)
        self.assertEqual(active_creds.count(), 1)
        self.assertEqual(active_creds.first().id, cred_active.id)

    def test_count_credentials_by_wallet(self):
        """Test counting credentials for a wallet."""
        # Create 3 credentials
        for i in range(3):
            self.issuance_service.issue_credential(
                issuer=self.issuer,
                holder=self.holder,
                organization=self.organization,
                credential_type=self.credential_type,
                credential_data={"claim": f"value{i}"},
                expires_at=timezone.now() + timezone.timedelta(days=365)
            )
        
        # Count credentials
        count = Credential.objects.count_by_wallet(self.wallet.id)
        self.assertEqual(count, 3)
