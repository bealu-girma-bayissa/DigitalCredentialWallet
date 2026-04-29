from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class CredentialType(models.Model):
    """
    Defines credential categories (e.g., DegreeCredential, EmployeeCredential).
    Template for credential structure — drives both issuance and wallet card display.
    """

    class Format(models.TextChoices):
        JWT_VC = "jwt_vc", "JWT-VC"
        SD_JWT = "sd_jwt", "SD-JWT"

    class Source(models.TextChoices):
        SYSTEM = "system", "System Created"
        ADMIN = "admin", "Admin Created"
        ISSUER = "issuer", "Issuer Created"
        OTHER = "other", "Other Sources"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    source = models.CharField(
        max_length=20, choices=Source.choices, default=Source.SYSTEM
    )
    version = models.IntegerField(default=1)
    description = models.TextField(blank=True)
    allowed_organization_type = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)

    # Friendly presentation metadata for UI rendering
    render_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text='Friendly display: {"title", "issuer_name", "icon", "background_color"}',
    )

    format = models.CharField(
        max_length=20, choices=Format.choices, default=Format.JWT_VC
    )
    proof_config = models.JSONField(
        default=dict,
        blank=True,
        help_text='Proof config: {"alg","kid"}',
    )

    revocation_config = models.JSONField(
        default=dict,
        blank=True,
        help_text='Revocation config: {"method":"statusList","statusListUrl":"..."}',
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_credential_types",
    )
    issuing_organization = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="owned_credential_types",
        help_text="The organization that owns this credential category."
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "credential_types"
        verbose_name = "Credential Type"
        verbose_name_plural = "Credential Types"
        unique_together = [["name", "version"]]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} v{self.version}"


class CredentialOption(models.Model):
    """
    Defines variants within a CredentialType (e.g., Bachelor, Master for a University Degree).
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.CASCADE, related_name="options"
    )
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=100, help_text="Machine-readable code (e.g., BACHELOR)")
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "credential_options"
        ordering = ["display_order", "name"]
        unique_together = [["credential_type", "code"]]

    def __str__(self) -> str:
        return f"{self.credential_type.name} - {self.name}"


class CredentialSchema(models.Model):
    """
    Defines the JSON schema structure for credentials.
    Each credential type can have multiple schema versions.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential_type = models.ForeignKey(
        CredentialType, on_delete=models.CASCADE, related_name="schemas"
    )
    credential_option = models.ForeignKey(
        CredentialOption,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="schemas",
        help_text="Optional link to a specific variant (e.g., Master degree template)"
    )
    schema_json = models.JSONField(help_text="JSON Schema defining credential structure")
    version = models.IntegerField(default=1)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "credential_schemas"
        verbose_name = "Credential Schema"
        verbose_name_plural = "Credential Schemas"
        unique_together = [["credential_type", "version"]]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.credential_type.name} Schema v{self.version}"


class CredentialClaim(models.Model):
    """
    Defines allowed attributes/claims for a credential schema.
    """

    class DataType(models.TextChoices):
        TEXT = "text", "Text"
        NUMBER = "number", "Number"
        DATE = "date", "Date"
        BOOLEAN = "boolean", "Boolean"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    schema = models.ForeignKey(
        CredentialSchema, on_delete=models.CASCADE, related_name="claims"
    )
    field_name = models.CharField(max_length=255)
    label = models.CharField(
        max_length=255,
        blank=True,
        help_text="Friendly label shown to holders (e.g., Given Name)",
    )
    type = models.CharField(
        max_length=20, choices=DataType.choices, default=DataType.TEXT
    )
    is_required = models.BooleanField(default=False)
    render_hint = models.JSONField(
        default=dict,
        blank=True,
        help_text='UI hints (e.g., {"format": "currency", "mask": true})',
    )
    display_order = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True)

    class Meta:
        db_table = "credential_claims"
        verbose_name = "Credential Claim"
        verbose_name_plural = "Credential Claims"
        unique_together = [["schema", "field_name"]]
        ordering = ["display_order", "field_name"]

    def __str__(self) -> str:
        return f"{self.schema.credential_type.name} - {self.field_name}"
