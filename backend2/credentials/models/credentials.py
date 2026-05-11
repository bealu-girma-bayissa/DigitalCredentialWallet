from __future__ import annotations

import uuid
import secrets
from django.db import models
from django.utils import timezone
from django.conf import settings
from .types import CredentialType


class CredentialQuerySet(models.QuerySet):
    """Custom QuerySet for wallet-scoped credential queries."""
    
    def by_wallet(self, wallet_id):
        """Get all credentials for a wallet."""
        return self.filter(wallet_id=wallet_id)
    
    def by_wallet_and_status(self, wallet_id, status):
        """Get credentials for a wallet filtered by status."""
        return self.filter(wallet_id=wallet_id, status=status)
    
    def by_wallet_and_type(self, wallet_id, credential_type_id):
        """Get credentials for a wallet filtered by type."""
        return self.filter(wallet_id=wallet_id, credential_type_id=credential_type_id)
    
    def by_wallet_and_status_and_type(self, wallet_id, status, credential_type_id):
        """Get credentials for a wallet filtered by status and type."""
        return self.filter(wallet_id=wallet_id, status=status, credential_type_id=credential_type_id)
    
    def active_for_wallet(self, wallet_id):
        """Get active credentials for a wallet."""
        return self.by_wallet_and_status(wallet_id, Credential.Status.ACTIVE)
    
    def count_by_wallet(self, wallet_id):
        """Count credentials for a wallet."""
        return self.filter(wallet_id=wallet_id).count()


class CredentialManager(models.Manager):
    """Custom manager for Credential model."""
    
    def get_queryset(self):
        return CredentialQuerySet(self.model, using=self._db)
    
    def by_wallet(self, wallet_id):
        return self.get_queryset().by_wallet(wallet_id)
    
    def by_wallet_and_status(self, wallet_id, status):
        return self.get_queryset().by_wallet_and_status(wallet_id, status)
    
    def by_wallet_and_type(self, wallet_id, credential_type_id):
        return self.get_queryset().by_wallet_and_type(wallet_id, credential_type_id)
    
    def active_for_wallet(self, wallet_id):
        return self.get_queryset().active_for_wallet(wallet_id)
    
    def count_by_wallet(self, wallet_id):
        return self.get_queryset().count_by_wallet(wallet_id)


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
    
    # Explicit wallet binding
    wallet = models.ForeignKey(
        "identity.Wallet",
        on_delete=models.CASCADE,
        related_name="credentials",
        null=True,
        blank=True,
        db_index=True,
        help_text="Explicit wallet ownership binding"
    )
    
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
    
    # Public sharing features
    share_token = models.CharField(
        max_length=64,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="Unique token for public credential sharing"
    )
    is_shareable = models.BooleanField(
        default=False,
        help_text="Whether this credential can be publicly shared"
    )
    share_created_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the credential was made shareable"
    )
    share_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Metadata for public sharing (title, description, etc.)"
    )
    
    # Custom manager for wallet-scoped queries
    objects = CredentialManager()

    class Meta:
        db_table = "credentials"
        verbose_name = "Credential"
        verbose_name_plural = "Credentials"
        ordering = ["-issued_at"]
        indexes = [
            models.Index(fields=["wallet", "status"]),
            models.Index(fields=["wallet", "credential_type", "status"]),
            models.Index(fields=["holder_did", "status"]),
            models.Index(fields=["issuer_did", "status"]),
            models.Index(fields=["credential_type", "status"]),
            models.Index(fields=["share_token"]),
        ]

    def save(self, *args, **kwargs) -> None:
        """Enforce immutability of the signed JWT."""
        if self.pk and Credential.objects.filter(pk=self.pk).exists():
            original = Credential.objects.get(pk=self.pk)
            if original.credential_jwt != self.credential_jwt:
                raise ValueError("Signed credentials cannot be modified.")
        super().save(*args, **kwargs)

    def generate_share_token(self) -> str:
        """Generate a unique share token for public credential sharing."""
        self.share_token = secrets.token_urlsafe(48)
        self.is_shareable = True
        self.share_created_at = timezone.now()
        return self.share_token
    
    def disable_sharing(self) -> None:
        """Disable public sharing of this credential."""
        self.is_shareable = False
        self.share_token = None
        self.share_created_at = None
    
    def get_share_url(self, base_url: str = None) -> str:
        """Get the public share URL for this credential."""
        if not self.is_shareable or not self.share_token:
            return None
        if base_url is None:
            base_url = "https://credentials.example.com"
        return f"{base_url}/share/{self.share_token}"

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
