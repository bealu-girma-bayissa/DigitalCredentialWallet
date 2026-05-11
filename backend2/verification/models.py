"""
Verification Models

Models for verifier registration, verification history, and verification tracking.
"""

import uuid
from django.db import models
from django.utils import timezone


class VerifierProfile(models.Model):
    """
    Profile for registered verifiers (Role 4A).
    
    Verifiers can register to:
    - Keep verification history
    - Search and filter verification records
    - Re-check past credentials
    - Access verification dashboard
    """
    
    VERIFIER_TYPE_CHOICES = [
        ('employer', 'Employer'),
        ('institution', 'Institution'),
        ('auditor', 'Auditor'),
        ('government', 'Government'),
        ('other', 'Other'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        'identity.User',
        on_delete=models.CASCADE,
        related_name='verifier_profile'
    )
    
    # Verifier information
    organization_name = models.CharField(
        max_length=255,
        help_text="Name of the organization"
    )
    verifier_type = models.CharField(
        max_length=50,
        choices=VERIFIER_TYPE_CHOICES,
        default='other',
        help_text="Type of verifier"
    )
    purpose = models.TextField(
        help_text="Purpose for verifying credentials (why they verify)"
    )
    
    # Contact information
    contact_email = models.EmailField(
        help_text="Contact email for the verifier"
    )
    contact_phone = models.CharField(
        max_length=20,
        null=True,
        blank=True,
        help_text="Contact phone number"
    )
    
    # Verification statistics
    total_verifications = models.PositiveIntegerField(
        default=0,
        help_text="Total number of verifications performed"
    )
    
    # Status
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this verifier account is active"
    )
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "verifier_profiles"
        verbose_name = "Verifier Profile"
        verbose_name_plural = "Verifier Profiles"
    
    def __str__(self):
        return f"{self.organization_name} ({self.verifier_type})"
    
    def increment_verification_count(self):
        """Increment total verification count."""
        self.total_verifications += 1
        self.save(update_fields=['total_verifications'])


class VerificationHistory(models.Model):
    """
    Verification history for registered verifiers (Role 4A).
    
    Records each verification performed by a registered verifier.
    Allows verifiers to:
    - View their verification history
    - Search and filter by date, result, or issuer
    - Re-check past credentials
    """
    
    VERIFICATION_RESULT_CHOICES = [
        ('valid', 'Valid'),
        ('revoked', 'Revoked'),
        ('expired', 'Expired'),
        ('not_found', 'Not Found'),
        ('invalid', 'Invalid'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    verifier = models.ForeignKey(
        VerifierProfile,
        on_delete=models.CASCADE,
        related_name='verification_history'
    )
    credential = models.ForeignKey(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='verifier_history'
    )
    
    # Verification details
    verified_at = models.DateTimeField(default=timezone.now)
    verification_method = models.CharField(
        max_length=50,
        choices=[
            ('url', 'Verification URL'),
            ('qr', 'QR Code Scan'),
            ('api', 'API Call'),
        ],
        default='url'
    )
    
    # Verification result
    result = models.CharField(
        max_length=50,
        choices=VERIFICATION_RESULT_CHOICES,
        default='valid'
    )
    
    # Credential information (snapshot at time of verification)
    credential_title = models.CharField(
        max_length=255,
        help_text="Title of the credential at time of verification"
    )
    issuer_name = models.CharField(
        max_length=255,
        help_text="Name of the issuer at time of verification"
    )
    issuer_logo_url = models.URLField(
        null=True,
        blank=True,
        help_text="Logo URL of the issuer at time of verification"
    )
    
    # Holder information (limited - no sensitive data)
    holder_name = models.CharField(
        max_length=255,
        help_text="Name of the credential holder"
    )
    
    # Credential status at time of verification
    credential_status = models.CharField(
        max_length=50,
        choices=[
            ('active', 'Active'),
            ('revoked', 'Revoked'),
            ('expired', 'Expired'),
            ('suspended', 'Suspended'),
        ],
        default='active'
    )
    
    # Timestamps
    credential_issued_at = models.DateTimeField(
        help_text="When the credential was issued"
    )
    credential_expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the credential expires"
    )
    
    class Meta:
        db_table = "verification_history"
        verbose_name = "Verification History"
        verbose_name_plural = "Verification History"
        ordering = ['-verified_at']
        indexes = [
            models.Index(fields=['verifier', 'verified_at']),
            models.Index(fields=['verifier', 'result']),
            models.Index(fields=['verifier', 'issuer_name']),
        ]
    
    def __str__(self):
        return f"{self.verifier.organization_name} verified {self.credential_title} on {self.verified_at}"


class VerificationRevocationReason(models.Model):
    """
    Stores revocation reasons for revoked credentials.
    
    When a credential is revoked, the reason is stored here
    and shown to registered verifiers in their verification history.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential = models.OneToOneField(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='revocation_reason'
    )
    
    reason = models.TextField(
        help_text="Reason for revoking the credential"
    )
    revoked_by = models.ForeignKey(
        'identity.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revoked_credentials'
    )
    revoked_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = "verification_revocation_reasons"
        verbose_name = "Verification Revocation Reason"
        verbose_name_plural = "Verification Revocation Reasons"
    
    def __str__(self):
        return f"Revocation reason for {self.credential.credential_uuid}"

