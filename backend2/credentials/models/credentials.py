from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings
from .types import CredentialType


class Credential(models.Model):
    """
    The central immutable record of an issued credential.
    The signed JWT is the single source of truth.
    """

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        REVOKED = "revoked", "Revoked"
        EXPIRED = "expired", "Expired"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential_uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    
    # SSI Metadata
    holder_did = models.CharField(max_length=500, db_index=True)
    issuer_did = models.CharField(max_length=500, blank=True)
    
    # Internal relations
    organization = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.PROTECT,
        related_name="issued_credentials",
    )
    issued_by_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="issued_credentials",
    )
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.PROTECT, related_name="credentials"
    )
    schema_version = models.PositiveIntegerField(default=1)
    
    # The Payload
    credential_jwt = models.TextField(help_text="Signed VC payload")
    
    # UI Rendering hint
    render_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Friendly display labels and colors"
    )
    
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ACTIVE
    )
    issued_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "credentials"
        verbose_name = "Credential"
        verbose_name_plural = "Credentials"
        ordering = ["-issued_at"]
        indexes = [
            models.Index(fields=["holder_did", "status"]),
            models.Index(fields=["issuer_did", "status"]),
            models.Index(fields=["credential_type", "status"]),
        ]

    def save(self, *args, **kwargs) -> None:
        """Enforce immutability of the signed JWT."""
        if self.pk and Credential.objects.filter(pk=self.pk).exists():
            original = Credential.objects.get(pk=self.pk)
            if original.credential_jwt != self.credential_jwt:
                raise ValueError("Signed credentials cannot be modified.")
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.credential_type.name} to {self.holder_did[:15]}..."


class CredentialClaimValue(models.Model):
    """
    Denormalized index for fast searching across claims.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential = models.ForeignKey(
        Credential, on_delete=models.CASCADE, related_name="claim_values"
    )
    claim_path = models.CharField(max_length=255)
    value = models.TextField()

    class Meta:
        db_table = "credential_claim_values"
        verbose_name = "Credential Claim Value"
        verbose_name_plural = "Credential Claim Values"
        unique_together = [["credential", "claim_path"]]
        indexes = [
            models.Index(fields=["claim_path", "value"]),
        ]


class Revocation(models.Model):
    """
    Canonical kill-switch for credentials.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential = models.OneToOneField(
        Credential, on_delete=models.CASCADE, related_name="revocation"
    )
    revoked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="revocations",
    )
    reason = models.TextField(blank=True)
    revoked_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "revocations"
        verbose_name = "Revocation"
        verbose_name_plural = "Revocations"
        ordering = ["-revoked_at"]

    def __str__(self) -> str:
        return f"Revocation of {self.credential.credential_uuid}"
