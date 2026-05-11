"""
Presentation Models

Implements W3C Verifiable Presentations for credential sharing.
"""

from __future__ import annotations

import uuid
import json
from django.db import models
from django.utils import timezone
from django.conf import settings


class Presentation(models.Model):
    """
    A verifiable presentation containing one or more credentials.
    
    Presentations are signed by the holder and can be verified by verifiers.
    """
    
    class Status(models.TextChoices):
        CREATED = 'created', 'Created'
        SIGNED = 'signed', 'Signed'
        VERIFIED = 'verified', 'Verified'
        REJECTED = 'rejected', 'Rejected'
        EXPIRED = 'expired', 'Expired'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Holder and wallet
    holder_did = models.CharField(max_length=500, db_index=True)
    wallet = models.ForeignKey(
        'identity.Wallet',
        on_delete=models.CASCADE,
        related_name='presentations',
        null=True,
        blank=True
    )
    
    # Presentation data
    presentation_jwt = models.TextField(help_text="Signed presentation JWT")
    
    # Credentials in presentation
    credentials = models.ManyToManyField(
        'credentials.Credential',
        related_name='presentations',
        help_text="Credentials included in this presentation"
    )
    
    # Verification context
    verifier_did = models.CharField(
        max_length=500,
        blank=True,
        help_text="DID of the verifier requesting this presentation"
    )
    verification_request_id = models.UUIDField(
        null=True,
        blank=True,
        db_index=True,
        help_text="Link to verification request"
    )
    
    # Nonce for replay prevention
    nonce = models.CharField(
        max_length=255,
        blank=True,
        help_text="Nonce from verification request"
    )
    
    # Status tracking
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.CREATED,
        db_index=True
    )
    
    # Timestamps
    created_at = models.DateTimeField(default=timezone.now)
    signed_at = models.DateTimeField(null=True, blank=True)
    verified_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional presentation metadata"
    )
    
    class Meta:
        db_table = 'presentations'
        verbose_name = 'Presentation'
        verbose_name_plural = 'Presentations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['holder_did', 'status']),
            models.Index(fields=['verifier_did', 'status']),
            models.Index(fields=['verification_request_id']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self) -> str:
        return f"Presentation {self.id} by {self.holder_did[:15]}..."


class PresentationClaim(models.Model):
    """
    Tracks which claims from a credential are included in a presentation.
    
    Enables selective disclosure - holder can choose which claims to share.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Presentation and credential
    presentation = models.ForeignKey(
        Presentation,
        on_delete=models.CASCADE,
        related_name='disclosed_claims'
    )
    
    credential = models.ForeignKey(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='disclosed_in_presentations'
    )
    
    # Claim path (e.g., "credentialSubject.name")
    claim_path = models.CharField(max_length=255)
    
    # Claim value (for audit trail)
    claim_value = models.TextField(blank=True)
    
    class Meta:
        db_table = 'presentation_claims'
        verbose_name = 'Presentation Claim'
        verbose_name_plural = 'Presentation Claims'
        unique_together = [['presentation', 'credential', 'claim_path']]
        ordering = ['claim_path']
    
    def __str__(self) -> str:
        return f"{self.presentation.id} - {self.claim_path}"


class PresentationVerification(models.Model):
    """
    Audit trail for presentation verifications.
    """
    
    class Result(models.TextChoices):
        VERIFIED = 'verified', 'Verified'
        REJECTED = 'rejected', 'Rejected'
        FAILED = 'failed', 'Failed'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Presentation being verified
    presentation = models.ForeignKey(
        Presentation,
        on_delete=models.CASCADE,
        related_name='verifications'
    )
    
    # Verification result
    result = models.CharField(
        max_length=20,
        choices=Result.choices,
        db_index=True
    )
    
    # Verification details
    verification_details = models.JSONField(
        default=dict,
        help_text="Detailed verification results for each rule"
    )
    
    # Verifier info
    verifier_did = models.CharField(max_length=500, blank=True)
    verified_by_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='presentation_verifications'
    )
    
    # Rejection reason
    rejection_reason = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'presentation_verifications'
        verbose_name = 'Presentation Verification'
        verbose_name_plural = 'Presentation Verifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['presentation', 'result']),
            models.Index(fields=['verifier_did', 'result']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self) -> str:
        return f"Verification {self.id} - {self.result}"
