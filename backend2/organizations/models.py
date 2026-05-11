"""
Organization models for the digital wallet system.

Represents issuers, verifiers, and other organizations in the system.
"""

import uuid
from django.db import models
from django.utils import timezone


class Organization(models.Model):
    """
    Represents an organization (issuer, verifier, or both).
    
    Organizations can be government bodies, educational institutions,
    healthcare providers, employers, or any entity that issues or verifies credentials.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Basic information
    name = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    
    # Organization type
    ORGANIZATION_TYPES = [
        ('government', 'Government'),
        ('education', 'Education'),
        ('healthcare', 'Healthcare'),
        ('financial', 'Financial'),
        ('employer', 'Employer'),
        ('professional', 'Professional'),
        ('other', 'Other'),
    ]
    organization_type = models.CharField(max_length=50, choices=ORGANIZATION_TYPES)
    
    # Contact information
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    website = models.URLField(blank=True)
    
    # Status
    is_active = models.BooleanField(default=True)
    is_accredited = models.BooleanField(default=False, help_text="Accredited to issue credentials")
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "organizations"
        ordering = ["name"]
        indexes = [
            models.Index(fields=["is_active", "is_accredited"]),
            models.Index(fields=["organization_type"]),
        ]
    
    def __str__(self):
        return self.name
