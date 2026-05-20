"""
Trust Registry Models

Manages issuer accreditations, verifier authorizations, and credential type authorizations.
Implements the national trust registry for credential issuance and verification.
"""

from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class IssuerAccreditation(models.Model):
    """
    Accreditation record for an organization as a credential issuer.
    
    Tracks:
    - Issuer organization and DID
    - Accreditation status and validity period
    - Credential types authorized for issuance
    - Audit trail of accreditation changes
    """
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending Review'
        APPROVED = 'approved', 'Approved'
        SUSPENDED = 'suspended', 'Suspended'
        REVOKED = 'revoked', 'Revoked'
        EXPIRED = 'expired', 'Expired'
    
    class AccreditationType(models.TextChoices):
        FULL = 'full', 'Full Accreditation'
        LIMITED = 'limited', 'Limited Accreditation'
        PROVISIONAL = 'provisional', 'Provisional Accreditation'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.OneToOneField(
        'organizations.Organization',
        on_delete=models.PROTECT,
        related_name='issuer_accreditation',
        help_text='Organization accredited as an issuer'
    )
    issuer_did = models.CharField(
        max_length=255,
        unique=True,
        db_index=True,
        help_text='DID of the issuer organization'
    )
    
    # Accreditation details
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    accreditation_type = models.CharField(
        max_length=20,
        choices=AccreditationType.choices,
        default=AccreditationType.PROVISIONAL
    )
    
    # Validity period
    issued_at = models.DateTimeField(default=timezone.now)
    valid_from = models.DateTimeField(default=timezone.now)
    valid_until = models.DateTimeField(
        help_text='Accreditation expiration date'
    )
    
    # Accreditation details
    accreditation_level = models.IntegerField(
        default=1,
        help_text='Accreditation level (1-5, higher = more trusted)'
    )
    trust_score = models.FloatField(
        default=0.0,
        help_text='Trust score based on issuance history (0.0-1.0)'
    )
    
    # Metadata
    accreditation_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text='Additional accreditation metadata'
    )
    
    # Audit trail
    accredited_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='accredited_issuers'
    )
    accreditation_notes = models.TextField(blank=True)
    
    # Suspension/Revocation
    suspended_at = models.DateTimeField(null=True, blank=True)
    suspended_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='suspended_issuers'
    )
    suspension_reason = models.TextField(blank=True)
    
    revoked_at = models.DateTimeField(null=True, blank=True)
    revoked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revoked_issuers'
    )
    revocation_reason = models.TextField(blank=True)
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'issuer_accreditations'
        verbose_name = 'Issuer Accreditation'
        verbose_name_plural = 'Issuer Accreditations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'valid_until']),
            models.Index(fields=['issuer_did']),
            models.Index(fields=['organization']),
        ]
    
    def __str__(self) -> str:
        return f"{self.organization.name} - {self.get_status_display()}"
    
    def is_valid(self) -> bool:
        """Check if accreditation is currently valid."""
        now = timezone.now()
        return (
            self.status == self.Status.APPROVED and
            self.valid_from <= now <= self.valid_until
        )
    
    def is_expired(self) -> bool:
        """Check if accreditation has expired."""
        return timezone.now() > self.valid_until


class CredentialTypeAuthorization(models.Model):
    """
    Authorization for an issuer to issue a specific credential type.
    
    Tracks:
    - Issuer and credential type relationship
    - Authorization status and validity
    - Issuance limits and quotas
    - Audit trail
    """
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending Review'
        APPROVED = 'approved', 'Approved'
        SUSPENDED = 'suspended', 'Suspended'
        REVOKED = 'revoked', 'Revoked'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    issuer_accreditation = models.ForeignKey(
        IssuerAccreditation,
        on_delete=models.CASCADE,
        related_name='credential_type_authorizations'
    )
    credential_type = models.ForeignKey(
        'credentials.CredentialType',
        on_delete=models.PROTECT,
        related_name='issuer_authorizations'
    )
    
    # Authorization status
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    
    # Validity period
    valid_from = models.DateTimeField(default=timezone.now)
    valid_until = models.DateTimeField(
        help_text='Authorization expiration date'
    )
    
    # Issuance limits
    max_issuances_per_month = models.IntegerField(
        null=True,
        blank=True,
        help_text='Maximum credentials that can be issued per month'
    )
    issuances_this_month = models.IntegerField(
        default=0,
        help_text='Number of credentials issued this month'
    )
    total_issuances = models.IntegerField(
        default=0,
        help_text='Total credentials issued under this authorization'
    )
    
    # Metadata
    authorization_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text='Additional authorization metadata'
    )
    
    # Audit trail
    authorized_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='authorized_credential_types'
    )
    authorization_notes = models.TextField(blank=True)
    
    # Suspension/Revocation
    suspended_at = models.DateTimeField(null=True, blank=True)
    suspended_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='suspended_credential_authorizations'
    )
    suspension_reason = models.TextField(blank=True)
    
    revoked_at = models.DateTimeField(null=True, blank=True)
    revoked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revoked_credential_authorizations'
    )
    revocation_reason = models.TextField(blank=True)
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'credential_type_authorizations'
        verbose_name = 'Credential Type Authorization'
        verbose_name_plural = 'Credential Type Authorizations'
        unique_together = [['issuer_accreditation', 'credential_type']]
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'valid_until']),
            models.Index(fields=['issuer_accreditation']),
            models.Index(fields=['credential_type']),
        ]
    
    def __str__(self) -> str:
        return f"{self.issuer_accreditation.organization.name} - {self.credential_type.name}"
    
    def is_valid(self) -> bool:
        """Check if authorization is currently valid."""
        now = timezone.now()
        return (
            self.status == self.Status.APPROVED and
            self.valid_from <= now <= self.valid_until
        )
    
    def can_issue(self) -> bool:
        """Check if issuer can issue under this authorization."""
        if not self.is_valid():
            return False
        
        if self.max_issuances_per_month is not None:
            if self.issuances_this_month >= self.max_issuances_per_month:
                return False
        
        return True


class VerifierAuthorization(models.Model):
    """
    Authorization for an organization to verify credentials.
    
    Tracks:
    - Verifier organization and DID
    - Authorization status and validity
    - Verification scope and limits
    - Audit trail
    """
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending Review'
        APPROVED = 'approved', 'Approved'
        SUSPENDED = 'suspended', 'Suspended'
        REVOKED = 'revoked', 'Revoked'
    
    class VerificationScope(models.TextChoices):
        ALL = 'all', 'All Credential Types'
        LIMITED = 'limited', 'Limited Credential Types'
        SPECIFIC = 'specific', 'Specific Credential Types'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.OneToOneField(
        'organizations.Organization',
        on_delete=models.PROTECT,
        related_name='verifier_authorization'
    )
    verifier_did = models.CharField(
        max_length=255,
        unique=True,
        db_index=True,
        help_text='DID of the verifier organization'
    )
    
    # Authorization details
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    
    # Verification scope
    verification_scope = models.CharField(
        max_length=20,
        choices=VerificationScope.choices,
        default=VerificationScope.LIMITED
    )
    
    # Validity period
    issued_at = models.DateTimeField(default=timezone.now)
    valid_from = models.DateTimeField(default=timezone.now)
    valid_until = models.DateTimeField(
        help_text='Authorization expiration date'
    )
    
    # Verification limits
    max_verifications_per_day = models.IntegerField(
        null=True,
        blank=True,
        help_text='Maximum verifications per day'
    )
    verifications_today = models.IntegerField(
        default=0,
        help_text='Number of verifications today'
    )
    total_verifications = models.IntegerField(
        default=0,
        help_text='Total verifications performed'
    )
    
    # Metadata
    authorization_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text='Additional authorization metadata'
    )
    
    # Audit trail
    authorized_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='authorized_verifiers'
    )
    authorization_notes = models.TextField(blank=True)
    
    # Suspension/Revocation
    suspended_at = models.DateTimeField(null=True, blank=True)
    suspended_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='suspended_verifiers'
    )
    suspension_reason = models.TextField(blank=True)
    
    revoked_at = models.DateTimeField(null=True, blank=True)
    revoked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revoked_verifiers'
    )
    revocation_reason = models.TextField(blank=True)
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'verifier_authorizations'
        verbose_name = 'Verifier Authorization'
        verbose_name_plural = 'Verifier Authorizations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'valid_until']),
            models.Index(fields=['verifier_did']),
            models.Index(fields=['organization']),
        ]
    
    def __str__(self) -> str:
        return f"{self.organization.name} - {self.get_status_display()}"
    
    def is_valid(self) -> bool:
        """Check if authorization is currently valid."""
        now = timezone.now()
        return (
            self.status == self.Status.APPROVED and
            self.valid_from <= now <= self.valid_until
        )
    
    def can_verify(self) -> bool:
        """Check if verifier can perform verifications."""
        if not self.is_valid():
            return False
        
        if self.max_verifications_per_day is not None:
            if self.verifications_today >= self.max_verifications_per_day:
                return False
        
        return True


class AccreditationAuditLog(models.Model):
    """
    Audit trail for accreditation and authorization changes.
    
    Tracks all changes to issuer accreditations and verifier authorizations.
    """
    
    class Action(models.TextChoices):
        CREATED = 'created', 'Created'
        APPROVED = 'approved', 'Approved'
        SUSPENDED = 'suspended', 'Suspended'
        REVOKED = 'revoked', 'Revoked'
        UPDATED = 'updated', 'Updated'
        RENEWED = 'renewed', 'Renewed'
        CREDENTIAL_TYPE_ADDED = 'cred_type_added', 'Credential Type Added'
        CREDENTIAL_TYPE_REMOVED = 'cred_type_removed', 'Credential Type Removed'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Can be either issuer or verifier accreditation
    issuer_accreditation = models.ForeignKey(
        IssuerAccreditation,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    verifier_authorization = models.ForeignKey(
        VerifierAuthorization,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    
    action = models.CharField(
        max_length=50,
        choices=Action.choices
    )
    description = models.TextField()
    
    # Change details
    old_values = models.JSONField(default=dict, blank=True)
    new_values = models.JSONField(default=dict, blank=True)
    
    # Audit trail
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'accreditation_audit_logs'
        verbose_name = 'Accreditation Audit Log'
        verbose_name_plural = 'Accreditation Audit Logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['issuer_accreditation']),
            models.Index(fields=['verifier_authorization']),
            models.Index(fields=['action']),
        ]
    
    def __str__(self) -> str:
        return f"{self.get_action_display()} - {self.created_at}"
