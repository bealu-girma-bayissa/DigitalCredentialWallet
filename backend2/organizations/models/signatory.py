"""
Signatory Model

Represents authorized signatories for issuer organizations.
"""

from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone


class Signatory(models.Model):
    """
    Represents an authorized signatory for an issuer organization.
    
    Signatories are individuals authorized to sign credentials on behalf
    of the organization. Multiple signatories can be added (e.g., Director, Dean).
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        'Organization',
        on_delete=models.CASCADE,
        related_name='signatories',
        help_text='Organization this signatory belongs to'
    )
    
    # Signatory information
    name = models.CharField(
        max_length=255,
        help_text='Full name of the signatory'
    )
    title = models.CharField(
        max_length=255,
        help_text='Title/position of the signatory (e.g., Director, Dean)'
    )
    signature_url = models.URLField(
        help_text='URL to the signatory signature image'
    )
    
    # Status
    is_primary = models.BooleanField(
        default=False,
        help_text='Whether this is the primary signatory'
    )
    is_active = models.BooleanField(
        default=True,
        help_text='Whether this signatory is active'
    )
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'signatories'
        verbose_name = 'Signatory'
        verbose_name_plural = 'Signatories'
        ordering = ['-is_primary', '-created_at']
        indexes = [
            models.Index(fields=['organization', 'is_primary']),
            models.Index(fields=['organization', 'is_active']),
        ]
        unique_together = [['organization', 'name']]
    
    def __str__(self):
        return f"{self.name} ({self.title}) - {self.organization.name}"
    
    def set_as_primary(self):
        """Set this signatory as primary and unset others."""
        # Unset all other signatories for this organization
        Signatory.objects.filter(
            organization=self.organization,
            is_primary=True
        ).exclude(id=self.id).update(is_primary=False)
        
        # Set this as primary
        self.is_primary = True
        self.save()
