from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from .request import VerificationRequest


class Presentation(models.Model):
    """
    Package of credentials shared by holder with verifier.
    Follows W3C Verifiable Presentations standard.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wallet = models.ForeignKey(
        "identity.Wallet",
        on_delete=models.CASCADE,
        related_name="presentations",
        null=True,
        blank=True,
    )
    holder_did = models.CharField(max_length=500, db_index=True)
    verifier_org = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.CASCADE,
        related_name="received_presentations",
        null=True,
        blank=True,
    )
    presentation_jwt = models.TextField(help_text="JWT-encoded verifiable presentation")
    verification_request = models.ForeignKey(
        VerificationRequest,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="presentations",
    )
    # Purpose shown in holder's history (from verification_request.purpose)
    purpose = models.CharField(
        max_length=500,
        blank=True,
        help_text="Purpose of this presentation, shown in holder history",
    )
    # Claim names disclosed — stored for history log (no values, just keys)
    disclosed_claims_snapshot = models.JSONField(
        default=list,
        blank=True,
        help_text="List of claim names disclosed, for history display only",
    )
    is_holder_initiated = models.BooleanField(
        default=False,
        help_text="Whether the holder generated this presentation without a verifier request"
    )
    callback_url = models.URLField(
        max_length=500,
        null=True,
        blank=True,
        help_text="Optional URL to notify the wallet after verification"
    )
    expires_at = models.DateTimeField(
        null=True, 
        blank=True,
        help_text="Expiration time for holder-initiated links"
    )
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "presentations"
        verbose_name = "Presentation"
        verbose_name_plural = "Presentations"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Presentation {self.id} by {self.holder_did}"


class PresentationCredential(models.Model):
    """
    Links credentials included in a presentation.
    Allows tracking which credentials were shared together.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    presentation = models.ForeignKey(
        Presentation, on_delete=models.CASCADE, related_name="credentials"
    )
    credential = models.ForeignKey(
        "credentials.Credential", on_delete=models.CASCADE, related_name="presentations"
    )
    disclosed_claims = models.JSONField(default=list, help_text="List of claim names disclosed")

    class Meta:
        db_table = "presentation_credentials"
        verbose_name = "Presentation Credential"
        verbose_name_plural = "Presentation Credentials"
        unique_together = [["presentation", "credential"]]

    def __str__(self) -> str:
        return f"Presentation {self.presentation.id} - Credential {self.credential.credential_uuid}"
