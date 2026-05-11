"""
Credential Verification Models

Models for tracking credential verification activity and verification URLs.
"""

import uuid
from django.db import models
from django.utils import timezone


class CredentialVerification(models.Model):
    """
    Track verification activity for credentials.
    Records when and how many times a credential has been verified.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential = models.OneToOneField(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='verification_tracking'
    )
    
    # Verification URL
    verification_url = models.CharField(
        max_length=500,
        unique=True,
        db_index=True,
        help_text="Unique URL for credential verification"
    )
    verification_token = models.CharField(
        max_length=255,
        unique=True,
        db_index=True,
        help_text="Secure token for verification"
    )
    
    # Verification statistics
    verification_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of times this credential has been verified"
    )
    last_verified_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Last time this credential was verified"
    )
    
    # Verification status
    is_verifiable = models.BooleanField(
        default=True,
        help_text="Whether this credential can still be verified"
    )
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "credential_verifications"
        verbose_name = "Credential Verification"
        verbose_name_plural = "Credential Verifications"
    
    def __str__(self):
        return f"Verification for {self.credential.credential_uuid}"
    
    def increment_verification_count(self):
        """Increment verification count and update last verified time."""
        self.verification_count += 1
        self.last_verified_at = timezone.now()
        self.save(update_fields=['verification_count', 'last_verified_at'])
    
    def disable_verification(self):
        """Disable verification for this credential."""
        self.is_verifiable = False
        self.save(update_fields=['is_verifiable'])


class CredentialVerificationLog(models.Model):
    """
    Detailed log of credential verification events.
    Records each verification attempt with timestamp and metadata.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential = models.ForeignKey(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='verification_logs'
    )
    
    # Verification details
    verified_at = models.DateTimeField(default=timezone.now)
    verification_method = models.CharField(
        max_length=50,
        choices=[
            ('url', 'Verification URL'),
            ('qr', 'QR Code Scan'),
            ('api', 'API Call'),
            ('manual', 'Manual Verification'),
        ],
        default='url'
    )
    
    # Verifier information (anonymous - no identity stored)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    
    # Verification result
    is_valid = models.BooleanField(default=True)
    verification_status = models.CharField(
        max_length=50,
        choices=[
            ('active', 'Active'),
            ('revoked', 'Revoked'),
            ('expired', 'Expired'),
            ('invalid', 'Invalid'),
        ],
        default='active'
    )
    
    class Meta:
        db_table = "credential_verification_logs"
        verbose_name = "Credential Verification Log"
        verbose_name_plural = "Credential Verification Logs"
        ordering = ['-verified_at']
        indexes = [
            models.Index(fields=['credential', 'verified_at']),
            models.Index(fields=['verified_at']),
        ]
    
    def __str__(self):
        return f"Verification of {self.credential.credential_uuid} at {self.verified_at}"
