from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from .request import VerificationRequest
from .presentation import Presentation


class VerificationResult(models.Model):
    """
    Summary of verification outcome for a presentation.
    """

    class VerificationStatus(models.TextChoices):
        SUCCESS = "success", "Verification Successful"
        FAILURE = "failure", "Verification Failed"
        PROCESSING = "processing", "Awaiting Verification"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # The request this result belongs to
    verification_request = models.ForeignKey(
        VerificationRequest,
        on_delete=models.CASCADE,
        related_name="results",
        null=True,
        blank=True,
    )
    # The actual presentation shared by the holder
    presentation = models.OneToOneField(
        Presentation,
        on_delete=models.CASCADE,
        related_name="verification_result",
        null=True,
        blank=True,
    )
    # Verifier organization context
    verifier_org = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.CASCADE,
        related_name="verification_results",
        null=True,
        blank=True,
    )
    # Verifier user who performed the verification
    verifier_user = models.ForeignKey(
        "identity.User",
        on_delete=models.SET_NULL,
        related_name="performed_verifications",
        null=True,
        blank=True,
    )
    # Verification details
    status = models.CharField(
        max_length=20,
        choices=VerificationStatus.choices,
        default=VerificationStatus.PROCESSING,
    )
    # Snapshots or logs for the verifier history
    verified_claims = models.JSONField(
        default=dict, help_text="Claims successfully verified and shown to the verifier"
    )
    verification_log = models.JSONField(
        default=list, help_text="Detailed verification steps and errors if any"
    )
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "verification_results"
        verbose_name = "Verification Result"
        verbose_name_plural = "Verification Results"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Result {self.id} for Presentation {self.presentation_id}"
