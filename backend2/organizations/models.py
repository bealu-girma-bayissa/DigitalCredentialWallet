"""
Organization models for the digital wallet system.

Represents issuers, verifiers, and other organizations in the system.
"""

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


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
    
    # Issuer Branding Fields (Phase 2A)
    issuer_id = models.UUIDField(
        unique=True,
        null=True,
        blank=True,
        editable=False,
        help_text="Unique issuer ID generated on approval"
    )
    logo_url = models.URLField(
        null=True,
        blank=True,
        help_text="Issuer logo URL for credentials"
    )
    seal_url = models.URLField(
        null=True,
        blank=True,
        help_text="Issuer seal/stamp URL for credentials"
    )
    brand_color = models.CharField(
        max_length=7,
        default='#000000',
        help_text="Brand color in hex format (e.g., #FF5733)"
    )
    issuer_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('approved', 'Approved'),
            ('revoked', 'Revoked'),
        ],
        default='pending',
        help_text="Issuer approval status"
    )
    issuer_approval_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Date when issuer was approved"
    )
    issuer_approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_issuers',
        help_text="Admin user who approved the issuer"
    )
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "organizations"
        ordering = ["name"]
        indexes = [
            models.Index(fields=["is_active", "is_accredited"]),
            models.Index(fields=["organization_type"]),
            models.Index(fields=["issuer_status"]),
        ]
    
    def __str__(self):
        return self.name
    
    def approve_as_issuer(self, approved_by):
        """Approve organization as an issuer and generate issuer_id."""
        if not self.issuer_id:
            self.issuer_id = uuid.uuid4()
        self.issuer_status = 'approved'
        self.issuer_approval_date = timezone.now()
        self.issuer_approved_by = approved_by
        self.save()
        return self.issuer_id
    
    def revoke_issuer_status(self):
        """Revoke issuer status."""
        self.issuer_status = 'revoked'
        self.save()



class Signatory(models.Model):
    """
    Represents an authorized signatory for an issuer organization.
    
    Signatories are individuals authorized to sign credentials on behalf
    of the organization. Multiple signatories can be added (e.g., Director, Dean).
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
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
