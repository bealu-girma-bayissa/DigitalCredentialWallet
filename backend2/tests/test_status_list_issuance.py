"""Tests for W3C credentialStatus embedded at issuance."""

import jwt
from django.test import TestCase
from django.utils import timezone

from credentials.models import CredentialType, CredentialSchema, StatusListEntry
from credentials.services.issuer_service import IssuanceService
from credentials.services.status_list_service import StatusListService
from identity.models import User, Wallet, DID, HolderIdentity
from organizations.models import Organization, OrganizationType
from trust_registry.models import IssuerAccreditation
from trust_registry.services import CredentialTypeAuthorizationService
from common.crypto_utils import KeyGenerationService, encrypt_private_key


class StatusListIssuanceTests(TestCase):
    def setUp(self):
        issuer_keypair = KeyGenerationService.generate_ed25519_keypair()
        self.org_type = OrganizationType.objects.create(name="Issuer Org")
        self.organization = Organization.objects.create(
            name="Test Issuer",
            organization_type=self.org_type,
            organization_did="did:web:issuer.test",
            public_key=issuer_keypair.public_key_pem,
            private_key_encrypted=encrypt_private_key(issuer_keypair.private_key_pem),
            is_active=True,
        )
        self.issuer = User.objects.create_user(
            email="issuer@test.com",
            password="test",
            role="issuer",
            national_id_verified=True,
        )
        self.holder = User.objects.create_user(
            email="holder@test.com",
            password="test",
            role="holder",
            national_id="999888777666",
            national_id_verified=True,
        )
        HolderIdentity.objects.create(
            user=self.holder,
            fayda_sub="NID_999888777666",
            full_name="Jane Holder",
            dob=timezone.now().date(),
            gender="F",
            address="1 Test Lane",
        )
        from common.crypto_utils import generate_did, generate_key_pair, encrypt_private_key as enc
        from identity.models import DIDKey

        wallet = Wallet.objects.create(user=self.holder, wallet_name="Wallet", is_active=True)
        priv, pub = generate_key_pair()
        did = DID.objects.create(
            wallet=wallet,
            did=generate_did(public_key_pem=pub),
            is_primary=True,
        )
        DIDKey.objects.create(
            did=did,
            public_key=pub,
            private_key_encrypted=enc(priv),
            algorithm="Ed25519",
            key_id="test-key",
        )

        self.credential_type = CredentialType.objects.create(
            name="Test VC",
            format="jwt_vc",
            created_by=self.issuer,
            is_active=True,
        )
        CredentialSchema.objects.create(
            credential_type=self.credential_type,
            schema_json={"type": "object", "properties": {"claim": {"type": "string"}}},
            version=1,
            is_active=True,
        )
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
        self.issuance = IssuanceService()

    def test_issued_vc_contains_credential_status(self):
        credential = self.issuance.issue_credential(
            issuer=self.issuer,
            holder=self.holder,
            organization=self.organization,
            credential_type=self.credential_type,
            credential_data={"claim": "ok"},
        )
        self.assertTrue(StatusListEntry.objects.filter(credential=credential).exists())

        decoded = jwt.decode(
            credential.credential_jwt,
            options={"verify_signature": False},
        )
        vc = decoded.get("vc", {})
        status = vc.get("credentialStatus", {})
        self.assertEqual(status.get("type"), "StatusList2021Entry")
        self.assertIn("statusListCredential", status)

        entry = StatusListEntry.objects.get(credential=credential)
        document = StatusListService.as_status_list_credential(entry.status_list)
        self.assertEqual(document["credentialSubject"]["encodedList"], entry.status_list.bitstring)
