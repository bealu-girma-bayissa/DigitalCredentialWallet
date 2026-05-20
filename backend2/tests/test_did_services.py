"""
Unit tests for DID Generation, Document Management, and Resolution Services.

Tests DID generation for issuers and holders, document creation, key rotation, and resolution.
"""

import pytest
from django.test import TestCase
from django.contrib.auth import get_user_model

from dids.models import DID, DIDDocument, DIDKey, DIDServiceEndpoint, KeyRotationEvent
from dids.services import (
    DIDGenerationService,
    DIDDocumentService,
    DIDPublicationService,
    DIDResolutionService,
)
from organizations.models import Organization, OrganizationType
from common.key_storage import KeyStorageManager

User = get_user_model()


def create_test_org():
    """Helper to create test organization."""
    org_type = OrganizationType.objects.create(name="Government")
    return Organization.objects.create(
        name="Test Government",
        organization_type=org_type,
        organization_did="did:web:example.com:test-gov",
        public_key="-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE\n-----END PUBLIC KEY-----",
        private_key_encrypted="encrypted_key_data"
    )


class TestDIDGenerationService(TestCase):
    """Tests for DIDGenerationService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.org = create_test_org()
        self.user = User.objects.create_user(email="holder@example.com", password="testpass")
    
    def test_generate_issuer_did_web(self):
        """Test generating issuer DID with did:web method."""
        did, public_key, private_key = DIDGenerationService.generate_issuer_did(
            organization=self.org,
            method="web",
            domain="example.com"
        )
        
        assert did.did_string.startswith("did:web:example.com:issuer:")
        assert did.method == "web"
        assert did.owner_organization == self.org
        assert did.is_published is False
        assert public_key.startswith("-----BEGIN PUBLIC KEY-----")
        assert private_key.startswith("-----BEGIN PRIVATE KEY-----")
    
    def test_generate_issuer_did_ion(self):
        """Test generating issuer DID with did:ion method."""
        did, public_key, private_key = DIDGenerationService.generate_issuer_did(
            organization=self.org,
            method="ion"
        )
        
        assert did.did_string.startswith("did:ion:")
        assert did.method == "ion"
        assert did.owner_organization == self.org
        assert public_key.startswith("-----BEGIN PUBLIC KEY-----")
        assert private_key.startswith("-----BEGIN PRIVATE KEY-----")
    
    def test_generate_issuer_did_invalid_method(self):
        """Test generating issuer DID with invalid method."""
        with pytest.raises(ValueError):
            DIDGenerationService.generate_issuer_did(
                organization=self.org,
                method="invalid"
            )
    
    def test_generate_holder_did_key(self):
        """Test generating holder DID with did:key method."""
        did, public_key, private_key = DIDGenerationService.generate_holder_did(
            user=self.user,
            method="key"
        )
        
        assert did.did_string.startswith("did:key:z6Mk")
        assert did.method == "key"
        assert did.owner_user == self.user
        assert did.is_published is False
        assert public_key.startswith("-----BEGIN PUBLIC KEY-----")
        assert private_key.startswith("-----BEGIN PRIVATE KEY-----")
    
    def test_generate_holder_did_web(self):
        """Test generating holder DID with did:web method."""
        did, public_key, private_key = DIDGenerationService.generate_holder_did(
            user=self.user,
            method="web"
        )
        
        assert did.did_string.startswith("did:web:")
        assert did.method == "web"
        assert did.owner_user == self.user
        assert public_key.startswith("-----BEGIN PUBLIC KEY-----")
        assert private_key.startswith("-----BEGIN PRIVATE KEY-----")
    
    def test_generate_holder_did_invalid_method(self):
        """Test generating holder DID with invalid method."""
        with pytest.raises(ValueError):
            DIDGenerationService.generate_holder_did(
                user=self.user,
                method="invalid"
            )
    
    def test_generate_keypair_ed25519(self):
        """Test generating Ed25519 keypair."""
        public_key, private_key = DIDGenerationService.generate_keypair("Ed25519")
        
        assert public_key.startswith("-----BEGIN PUBLIC KEY-----")
        assert private_key.startswith("-----BEGIN PRIVATE KEY-----")
        assert len(public_key) > 0
        assert len(private_key) > 0
    
    def test_generate_keypair_unsupported(self):
        """Test generating keypair with unsupported algorithm."""
        with pytest.raises(ValueError):
            DIDGenerationService.generate_keypair("unsupported")
    
    def test_create_key_id_default(self):
        """Test creating default key ID."""
        did_string = "did:web:example.com:issuer:123"
        key_id = DIDGenerationService.create_key_id(did_string)
        
        assert key_id == f"{did_string}#key-1"
    
    def test_create_key_id_custom(self):
        """Test creating custom key ID."""
        did_string = "did:web:example.com:issuer:123"
        key_id = DIDGenerationService.create_key_id(did_string, custom_id="signing-key")
        
        assert key_id == f"{did_string}#signing-key"
    
    def test_create_key_id_with_index(self):
        """Test creating key ID with specific index."""
        did_string = "did:web:example.com:issuer:123"
        key_id = DIDGenerationService.create_key_id(did_string, key_index=5)
        
        assert key_id == f"{did_string}#key-5"


class TestDIDDocumentService(TestCase):
    """Tests for DIDDocumentService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.org = create_test_org()
        
        # Create DID
        self.did = DID.objects.create(
            did_string="did:web:example.com:issuer:test",
            method="web",
            owner_organization=self.org
        )
        
        # Generate keypair
        from common.crypto_utils import KeyGenerationService
        keypair = KeyGenerationService.generate_ed25519_keypair()
        self.public_key = keypair.public_key_pem
        self.private_key = keypair.private_key_pem
    
    def test_create_did_document(self):
        """Test creating a DID document."""
        document = DIDDocumentService.create_did_document(
            did=self.did,
            public_key_pem=self.public_key
        )
        
        assert document.did == self.did
        assert document.version == "1.0.0"
        assert document.is_published is False
        assert "@context" in document.document_json
        assert "id" in document.document_json
        assert document.document_json["id"] == self.did.did_string
    
    def test_create_did_document_with_endpoints(self):
        """Test creating DID document with service endpoints."""
        endpoints = [
            {
                "id": "credential-delivery",
                "type": "CredentialDelivery",
                "url": "https://example.com/credentials"
            }
        ]
        
        document = DIDDocumentService.create_did_document(
            did=self.did,
            public_key_pem=self.public_key,
            service_endpoints=endpoints
        )
        
        assert "service" in document.document_json
        assert len(document.document_json["service"]) == 1
        assert document.document_json["service"][0]["id"] == "credential-delivery"
    
    def test_add_public_key(self):
        """Test adding a public key to DID document."""
        document = DIDDocumentService.create_did_document(
            did=self.did,
            public_key_pem=self.public_key
        )
        
        # Generate another keypair
        from common.crypto_utils import KeyGenerationService
        keypair2 = KeyGenerationService.generate_ed25519_keypair()
        
        # Add key
        key = DIDDocumentService.add_public_key(
            did_document=document,
            public_key_pem=keypair2.public_key_pem,
            key_id=f"{self.did.did_string}#key-2"
        )
        
        assert key.key_id == f"{self.did.did_string}#key-2"
        assert key.is_active is True
        
        # Verify document was updated
        document.refresh_from_db()
        assert len(document.document_json["publicKey"]) == 2
    
    def test_rotate_key(self):
        """Test key rotation."""
        document = DIDDocumentService.create_did_document(
            did=self.did,
            public_key_pem=self.public_key
        )
        
        # Generate new keypair
        from common.crypto_utils import KeyGenerationService
        keypair_new = KeyGenerationService.generate_ed25519_keypair()
        
        # Rotate key
        old_key, new_key = DIDDocumentService.rotate_key(
            did=self.did,
            old_key_id=f"{self.did.did_string}#key-1",
            new_public_key_pem=keypair_new.public_key_pem,
            reason="Scheduled rotation"
        )
        
        assert old_key.is_active is False
        assert old_key.revoked_at is not None
        assert new_key.is_active is True
        
        # Verify rotation event was recorded
        rotation_event = KeyRotationEvent.objects.get(did=self.did)
        assert rotation_event.old_key_id == f"{self.did.did_string}#key-1"
        assert rotation_event.reason == "Scheduled rotation"


class TestDIDPublicationService(TestCase):
    """Tests for DIDPublicationService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.org = create_test_org()
        
        # Create DID
        self.did = DID.objects.create(
            did_string="did:web:example.com:issuer:test",
            method="web",
            owner_organization=self.org,
            metadata={"domain": "example.com"}
        )
        
        # Create document
        from common.crypto_utils import KeyGenerationService
        keypair = KeyGenerationService.generate_ed25519_keypair()
        self.document = DIDDocumentService.create_did_document(
            did=self.did,
            public_key_pem=keypair.public_key_pem
        )
    
    def test_publish_did_document(self):
        """Test publishing a DID document."""
        result = DIDPublicationService.publish_did_document(self.did)
        
        assert "url" in result
        assert "timestamp" in result
        assert "did" in result
        assert result["did"] == self.did.did_string
        assert result["url"] == "https://example.com/.well-known/did.json"
        
        # Verify DID is marked as published
        self.did.refresh_from_db()
        assert self.did.is_published is True
        assert self.did.publication_url == "https://example.com/.well-known/did.json"


class TestDIDResolutionService(TestCase):
    """Tests for DIDResolutionService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.org = create_test_org()
        
        # Create DID
        self.did = DID.objects.create(
            did_string="did:web:example.com:issuer:test",
            method="web",
            owner_organization=self.org,
            is_published=True
        )
        
        # Create document
        from common.crypto_utils import KeyGenerationService
        keypair = KeyGenerationService.generate_ed25519_keypair()
        self.document = DIDDocumentService.create_did_document(
            did=self.did,
            public_key_pem=keypair.public_key_pem
        )
        self.document.is_published = True
        self.document.save()
        
        self.public_key = keypair.public_key_pem
    
    def test_resolve_did_local(self):
        """Test resolving a DID locally."""
        document = DIDResolutionService.resolve_did(self.did.did_string)
        
        assert document is not None
        assert document["id"] == self.did.did_string
        assert "@context" in document
    
    def test_resolve_did_not_found(self):
        """Test resolving a non-existent DID."""
        document = DIDResolutionService.resolve_did("did:web:example.com:issuer:nonexistent")
        
        assert document is None
    
    def test_get_public_key_from_did(self):
        """Test extracting public key from DID."""
        public_key = DIDResolutionService.get_public_key_from_did(self.did.did_string)
        
        assert public_key is not None
        assert public_key == self.public_key
    
    def test_get_public_key_not_found(self):
        """Test extracting public key from non-existent DID."""
        public_key = DIDResolutionService.get_public_key_from_did("did:web:example.com:issuer:nonexistent")
        
        assert public_key is None
