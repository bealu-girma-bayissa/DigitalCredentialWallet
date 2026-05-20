"""
verification/models/log_entry.py

Structured, queryable verification log entries.
Replaces the raw JSON blob in VerificationResult.verification_log
with a proper relational table — each check step is a row.
"""
from __future__ import annotations

import uuid

from django.db import models
from django.utils import timezone


class VerificationLogEntry(models.Model):
    """
    One row per verification check step performed on a credential.

    Linked to a VerificationResult so the full audit trail is queryable
    without parsing JSON.
    """

    class CheckName(models.TextChoices):
        SIGNATURE = "signature", "Signature Validity"
        REVOCATION = "revocation", "Revocation Status"
        EXPIRY = "expiry", "Expiration Check"
        ISSUER_TRUST = "issuer_trust", "Issuer Trust"
        DID_VALIDATION = "did_validation", "DID Validation"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    verification_result = models.ForeignKey(
        "verification.VerificationResult",
        on_delete=models.CASCADE,
        related_name="log_entries",
    )

    # Which credential this check was run against
    credential_id = models.UUIDField(db_index=True)
    credential_type = models.CharField(max_length=255, blank=True)
    issuer_name = models.CharField(max_length=255, blank=True)

    # The specific check performed
    check_name = models.CharField(
        max_length=50,
        choices=CheckName.choices,
        db_index=True,
    )

    passed = models.BooleanField(db_index=True)
    message = models.TextField(blank=True)

    # Extra context (e.g. expected vs actual signature, revocation reason)
    details = models.JSONField(default=dict, blank=True)

    checked_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "verification_log_entries"
        verbose_name = "Verification Log Entry"
        verbose_name_plural = "Verification Log Entries"
        ordering = ["checked_at"]
        indexes = [
            models.Index(fields=["verification_result", "check_name"]),
            models.Index(fields=["credential_id", "passed"]),
        ]

    def __str__(self) -> str:
        status = "PASS" if self.passed else "FAIL"
        return f"{self.check_name} — {status} ({self.credential_id})"
