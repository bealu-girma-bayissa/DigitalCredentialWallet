"""
API Key model for verifier organizations.
"""
import uuid
from django.db import models
from django.utils import timezone


class VerifierApiKey(models.Model):
    """
    API keys for verifier organizations to access verification APIs.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        'organizations.Organization',
        on_delete=models.CASCADE,
        related_name='api_keys'
    )
    name = models.CharField(
        max_length=255,
        help_text="Friendly name for the API key"
    )
    key = models.CharField(
        max_length=255,
        unique=True,
        db_index=True
    )
    created_by = models.ForeignKey(
        'identity.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_api_keys'
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    last_used_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'verifier_api_keys'
        verbose_name = 'Verifier API Key'
        verbose_name_plural = 'Verifier API Keys'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.organization.name})"
