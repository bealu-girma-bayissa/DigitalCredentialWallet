from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings
from .types import CredentialType, CredentialSchema, CredentialOption


class CredentialRequest(models.Model):
    """
    Manages the issuance request lifecycle.
    Separates verified identity claims from holder-provided additional claims.
    """

    class Status(models.TextChoices):
        PENDING = "pending", "Pending Approval"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        ISSUED = "issued", "Issued"

    class Method(models.TextChoices):
        HOLDER = "holder", "Holder Requested"
        SYSTEM = "system", "System Initiated"
        ADMIN = "admin", "Admin Assigned"
        OTHER = "other", "Other Sources"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    holder = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="credential_requests",
    )
    submission_method = models.CharField(
        max_length=20, choices=Method.choices, default=Method.HOLDER
    )
    organization = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.CASCADE,
        related_name="credential_requests",
    )
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.PROTECT, related_name="requests"
    )
    credential_option = models.ForeignKey(
        "credentials.CredentialOption",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="requests",
    )
    credential_schema = models.ForeignKey(
        CredentialSchema,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="requests",
    )
    
    # Pre-filled verified data from Identity Module
    identity_claims = models.JSONField(
        default=dict,
        blank=True,
        help_text="Auto-filled data from Identity (e.g., name, DOB, national_id)"
    )
    
    # Extra data filled by the holder
    additional_claims = models.JSONField(
        default=dict,
        blank=True,
        help_text="Custom fields filled manually by the holder"
    )
    
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING
    )
    credential = models.OneToOneField(
        "credentials.Credential",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="origin_request",
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_requests",
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "credential_requests"
        verbose_name = "Credential Request"
        verbose_name_plural = "Credential Requests"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "created_at"])]

    def __str__(self) -> str:
        return f"{self.holder.email} - {self.credential_type.name} ({self.status})"


class CredentialOffer(models.Model):
    """
    Issuer-initiated flow (QR codes or deep links).
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.CASCADE, related_name="offers"
    )
    issuer_org = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.CASCADE,
        related_name="credential_offers",
    )
    offer_code = models.CharField(max_length=255, unique=True, db_index=True)
    pre_authorized_claims = models.JSONField(
        default=dict,
        blank=True,
        help_text="Pre-filled claims for fast issuance",
    )
    recipient_hint = models.CharField(
        max_length=500,
        blank=True,
        help_text="Targeted DID or Email",
    )
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "credential_offers"
        verbose_name = "Credential Offer"
        verbose_name_plural = "Credential Offers"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Offer {self.offer_code} - {self.credential_type.name}"
