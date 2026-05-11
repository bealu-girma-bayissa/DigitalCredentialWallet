"""
Common models for the digital wallet system.

Includes models for secure key storage and audit logging.
"""

import uuid
from django.db import models
from django.conf import settings
from django.utils import timezone
from django.core.exceptions import ValidationError

from organizations.models import Organization


class StoredKey(models.Model):
    """
    Stores encrypted private keys for issuers and holders.
    
    Private keys are encrypted at rest using Django's Fernet encryption.
    All key operations are logged for audit trail.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Key identification
    key_id = models.CharField(max_length=255, unique=True, db_index=True)
    key_type = models.CharField(
        max_length=50,
        choices=[
            ('Ed25519', 'Ed25519'),
            ('secp256k1', 'secp256k1'),
            ('RSA', 'RSA'),
        ],
        default='Ed25519'
    )
    
    # Ownership
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="stored_keys"
    )
    owner_organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="stored_keys"
    )
    
    # Encrypted key material
    encrypted_private_key = models.BinaryField(help_text="Encrypted private key using Fernet")
    public_key = models.TextField(help_text="Public key in PEM format")
    
    # Key status
    is_active = models.BooleanField(default=True, db_index=True)
    rotated_at = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    PURPOSE_CHOICES = [
        ('signing', 'Signing'),
        ('encryption', 'Encryption'),
        ('authentication', 'Authentication'),
    ]
    purpose = models.CharField(
        max_length=50,
        choices=PURPOSE_CHOICES,
        default='signing'
    )
    metadata = models.JSONField(default=dict, blank=True)
    
    # Audit
    created_at = models.DateTimeField(default=timezone.now)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="created_keys"
    )
    
    class Meta:
        db_table = "stored_keys"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["owner_user", "is_active"]),
            models.Index(fields=["owner_organization", "is_active"]),
            models.Index(fields=["key_id"]),
            models.Index(fields=["created_at"]),
        ]
    
    def clean(self):
        """Validate that either owner_user or owner_organization is set."""
        if not self.owner_user and not self.owner_organization:
            raise ValidationError("Either owner_user or owner_organization must be set")
        if self.owner_user and self.owner_organization:
            raise ValidationError("Only one of owner_user or owner_organization can be set")
    
    def __str__(self):
        owner = self.owner_user or self.owner_organization
        return f"{self.key_id} ({owner})"


class SignatureAuditLog(models.Model):
    """
    Audit log for all signature operations.
    
    Records all signing and verification operations for compliance and forensics.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Operation
    OPERATION_CHOICES = [
        ('sign_credential', 'Sign Credential'),
        ('sign_presentation', 'Sign Presentation'),
        ('verify_credential', 'Verify Credential'),
        ('verify_presentation', 'Verify Presentation'),
        ('sign_data', 'Sign Data'),
        ('verify_data', 'Verify Data'),
    ]
    operation = models.CharField(max_length=50, choices=OPERATION_CHOICES, db_index=True)
    
    # Key information
    key_id = models.CharField(max_length=255, db_index=True)
    key_type = models.CharField(max_length=50)
    
    # Subject information
    SUBJECT_TYPE_CHOICES = [
        ('credential', 'Credential'),
        ('presentation', 'Presentation'),
        ('data', 'Data'),
    ]
    subject_type = models.CharField(max_length=50, choices=SUBJECT_TYPE_CHOICES)
    subject_id = models.CharField(max_length=255, db_index=True)
    
    # Result
    success = models.BooleanField(db_index=True)
    error_message = models.TextField(blank=True)
    
    # Metadata
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="signature_audits"
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    created_at = models.DateTimeField(default=timezone.now, db_index=True)
    
    class Meta:
        db_table = "signature_audit_logs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["key_id", "created_at"]),
            models.Index(fields=["subject_id", "created_at"]),
            models.Index(fields=["operation", "success"]),
        ]
    
    def __str__(self):
        return f"{self.operation} ({self.subject_id}) - {'Success' if self.success else 'Failed'}"
