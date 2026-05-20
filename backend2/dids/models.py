"""
DID (Decentralized Identifier) models for the digital wallet system.

Manages DID generation, storage, publication, and resolution.
"""

import uuid
from django.db import models
from django.conf import settings
from django.utils import timezone

from organizations.models import Organization


class DID(models.Model):
    """
    Represents a Decentralized Identifier (DID).
    
    DIDs are globally unique identifiers that resolve to DID documents
    containing public keys and service endpoints.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # DID identification
    did_string = models.CharField(max_length=500, unique=True, db_index=True)
    method = models.CharField(
        max_length=50,
        choices=[
            ('web', 'did:web'),
            ('ion', 'did:ion'),
            ('key', 'did:key'),
        ]
    )
    
    # Ownership
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="dids"
    )
    owner_organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="dids"
    )
    
    # Status
    is_published = models.BooleanField(default=False, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True)
    publication_url = models.URLField(max_length=500, null=True, blank=True)
    
    # Metadata
    metadata = models.JSONField(default=dict, blank=True)
    
    # Audit
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "dids_registry"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["did_string"]),
            models.Index(fields=["owner_user", "is_published"]),
            models.Index(fields=["owner_organization", "is_published"]),
            models.Index(fields=["method"]),
        ]
    
    def __str__(self):
        return self.did_string


class DIDDocument(models.Model):
    """
    Stores DID documents with versioning.
    
    DID documents are JSON-LD formatted and contain public keys,
    service endpoints, and verification methods.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    did = models.OneToOneField(DID, on_delete=models.CASCADE, related_name="document")
    
    # Document content
    document_json = models.JSONField(help_text="JSON-LD DID document")
    
    # Versioning
    version = models.CharField(max_length=50, default="1.0.0")
    previous_version = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="next_versions"
    )
    
    # Publication status
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    publication_url = models.URLField(max_length=500, null=True, blank=True)
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "did_documents_registry"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["did", "is_published"]),
            models.Index(fields=["created_at"]),
        ]
    
    def __str__(self):
        return f"{self.did.did_string} v{self.version}"


class DIDKey(models.Model):
    """
    Represents a public key in a DID document.
    
    Each DID can have multiple keys for different purposes
    (authentication, assertion, key agreement, etc.).
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    did_document = models.ForeignKey(
        DIDDocument,
        on_delete=models.CASCADE,
        related_name="keys"
    )
    
    # Key identification
    key_id = models.CharField(max_length=255)
    key_type = models.CharField(
        max_length=50,
        choices=[
            ('Ed25519VerificationKey2020', 'Ed25519'),
            ('EcdsaSecp256k1VerificationKey2019', 'secp256k1'),
            ('RsaVerificationKey2018', 'RSA'),
        ]
    )
    
    # Key material
    public_key_pem = models.TextField(help_text="Public key in PEM format")
    public_key_multibase = models.CharField(max_length=500, blank=True)
    
    # Key purposes
    PURPOSE_CHOICES = [
        ('authentication', 'Authentication'),
        ('assertionMethod', 'Assertion Method'),
        ('keyAgreement', 'Key Agreement'),
        ('capabilityInvocation', 'Capability Invocation'),
        ('capabilityDelegation', 'Capability Delegation'),
    ]
    purposes = models.JSONField(default=list, help_text="List of key purposes")
    
    # Status
    is_active = models.BooleanField(default=True)
    revoked_at = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "did_keys_registry"
        ordering = ["-created_at"]
        unique_together = [["did_document", "key_id"]]
        indexes = [
            models.Index(fields=["did_document", "is_active"]),
            models.Index(fields=["key_id"]),
        ]
    
    def __str__(self):
        return f"{self.did_document.did.did_string}#{self.key_id}"


class DIDServiceEndpoint(models.Model):
    """
    Service endpoints in DID documents.
    
    Service endpoints define how to interact with the DID subject
    (e.g., credential delivery, revocation status, etc.).
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    did_document = models.ForeignKey(
        DIDDocument,
        on_delete=models.CASCADE,
        related_name="service_endpoints"
    )
    
    service_id = models.CharField(max_length=255)
    service_type = models.CharField(
        max_length=255,
        choices=[
            ('CredentialDelivery', 'Credential Delivery'),
            ('CredentialStatus', 'Credential Status'),
            ('VerificationMethod', 'Verification Method'),
            ('LinkedDomains', 'Linked Domains'),
        ]
    )
    endpoint_url = models.URLField(max_length=500)
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "did_service_endpoints_registry"
        unique_together = [["did_document", "service_id"]]
        ordering = ["created_at"]
    
    def __str__(self):
        return f"{self.did_document.did.did_string}#{self.service_id}"


class KeyRotationEvent(models.Model):
    """
    Tracks key rotation history for audit trail.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    did = models.ForeignKey(DID, on_delete=models.CASCADE, related_name="key_rotations")
    
    old_key_id = models.CharField(max_length=255)
    new_key_id = models.CharField(max_length=255)
    reason = models.TextField(blank=True)
    
    rotated_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "key_rotation_events_registry"
        ordering = ["-rotated_at"]
        indexes = [
            models.Index(fields=["did", "rotated_at"]),
        ]
    
    def __str__(self):
        return f"{self.did.did_string}: {self.old_key_id} → {self.new_key_id}"
