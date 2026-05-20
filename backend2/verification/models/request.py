from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class VerificationRequest(models.Model):
    """
    Verifier requests credential proof from holder.
    Used in verifier-initiated flows (QR/URL session).
    input_descriptors follows Presentation Exchange spec.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    verifier_org = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.CASCADE,
        related_name="verification_requests",
    )
    credential_type = models.ForeignKey(
        "credentials.CredentialType",
        on_delete=models.CASCADE,
        related_name="verification_requests",
    )
    # Human-readable purpose shown to holder before consent
    purpose = models.CharField(
        max_length=500,
        blank=True,
        help_text='Purpose shown to holder e.g. "Job application – education verification"',
    )
    # Presentation Exchange input_descriptors: required/optional fields with paths
    input_descriptors = models.JSONField(
        default=list,
        blank=True,
        help_text="Presentation Exchange input_descriptors array",
    )
    request_data = models.JSONField(default=dict, help_text="Required claims or constraints")
    request_code = models.CharField(max_length=255, unique=True, db_index=True)
    is_fulfilled = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "verification_requests"
        verbose_name = "Verification Request"
        verbose_name_plural = "Verification Requests"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Verification Request {self.request_code}"
