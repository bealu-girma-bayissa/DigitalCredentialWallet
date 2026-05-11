"""
Credential Template Models

Defines credential templates for issuer branding and customization.
"""

from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class CredentialTemplate(models.Model):
    """
    Credential template for issuer branding and customization.
    
    Allows issuers to create branded credential templates with:
    - Custom layout (portrait, landscape, card)
    - Background images and presets
    - Font styles and border styles
    - Dynamic variables and custom fields
    - Logo, seal, QR code, and signature positioning
    """
    
    TEMPLATE_TYPE_CHOICES = [
        ('certificate', 'Professional Certificate'),
        ('academic', 'University/Academic'),
        ('award', 'Recognition/Award'),
        ('membership', 'Membership'),
        ('attendance', 'Attendance/Participation'),
        ('custom', 'Custom'),
    ]
    
    ORIENTATION_CHOICES = [
        ('portrait', 'Portrait'),
        ('landscape', 'Landscape'),
        ('card', 'Card Size'),
    ]
    
    FONT_STYLE_CHOICES = [
        ('default', 'Default'),
        ('serif', 'Serif'),
        ('sans-serif', 'Sans-Serif'),
        ('monospace', 'Monospace'),
    ]
    
    BORDER_STYLE_CHOICES = [
        ('none', 'None'),
        ('solid', 'Solid'),
        ('dashed', 'Dashed'),
        ('decorative', 'Decorative'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        'organizations.Organization',
        on_delete=models.CASCADE,
        related_name='credential_templates',
        help_text='Organization that owns this template'
    )
    
    # Basic information
    name = models.CharField(
        max_length=255,
        help_text='Template name (e.g., "University Degree Certificate")'
    )
    description = models.TextField(
        blank=True,
        help_text='Template description'
    )
    
    # Template type and layout
    template_type = models.CharField(
        max_length=20,
        choices=TEMPLATE_TYPE_CHOICES,
        default='custom',
        help_text='Type of credential template'
    )
    orientation = models.CharField(
        max_length=20,
        choices=ORIENTATION_CHOICES,
        default='portrait',
        help_text='Template orientation'
    )
    
    # Background and styling
    background_image_url = models.URLField(
        null=True,
        blank=True,
        help_text='URL to custom background image'
    )
    background_preset = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        help_text='Preset background design name'
    )
    font_style = models.CharField(
        max_length=20,
        choices=FONT_STYLE_CHOICES,
        default='default',
        help_text='Font style for template'
    )
    border_style = models.CharField(
        max_length=20,
        choices=BORDER_STYLE_CHOICES,
        default='none',
        help_text='Border style for template'
    )
    accent_color = models.CharField(
        max_length=7,
        default='#000000',
        help_text='Accent color in hex format'
    )
    
    # Content
    title = models.CharField(
        max_length=255,
        help_text='Credential title (e.g., "Certificate of Completion")'
    )
    body_text = models.TextField(
        help_text='Body text with {{variables}} support'
    )
    
    # Element positions (JSON with x, y, width, height)
    logo_position = models.JSONField(
        default=dict,
        blank=True,
        help_text='Logo position: {x, y, width, height}'
    )
    seal_position = models.JSONField(
        default=dict,
        blank=True,
        help_text='Seal position: {x, y, width, height}'
    )
    qr_code_position = models.JSONField(
        default=dict,
        blank=True,
        help_text='QR code position: {x, y, width, height}'
    )
    signature_position = models.JSONField(
        default=dict,
        blank=True,
        help_text='Signature position: {x, y, width, height}'
    )
    
    # Status
    is_active = models.BooleanField(
        default=True,
        help_text='Whether template is active'
    )
    
    # Metadata
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'credential_templates'
        verbose_name = 'Credential Template'
        verbose_name_plural = 'Credential Templates'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['organization', 'is_active']),
            models.Index(fields=['template_type']),
        ]
    
    def __str__(self):
        return f"{self.name} ({self.get_template_type_display()})"


class TemplateField(models.Model):
    """
    Custom field definition for a credential template.
    
    Allows issuers to define custom fields like Score, Department, etc.
    """
    
    FIELD_TYPE_CHOICES = [
        ('text', 'Text'),
        ('number', 'Number'),
        ('date', 'Date'),
        ('dropdown', 'Dropdown'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    template = models.ForeignKey(
        CredentialTemplate,
        on_delete=models.CASCADE,
        related_name='fields',
        help_text='Template this field belongs to'
    )
    
    # Field definition
    field_name = models.CharField(
        max_length=255,
        help_text='Machine-readable field name'
    )
    label = models.CharField(
        max_length=255,
        help_text='User-friendly field label'
    )
    field_type = models.CharField(
        max_length=20,
        choices=FIELD_TYPE_CHOICES,
        default='text',
        help_text='Field data type'
    )
    
    # Validation
    is_required = models.BooleanField(
        default=False,
        help_text='Whether field is required'
    )
    default_value = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        help_text='Default value for field'
    )
    
    # Dropdown options (JSON array)
    dropdown_options = models.JSONField(
        null=True,
        blank=True,
        help_text='Options for dropdown field: ["option1", "option2"]'
    )
    
    # Position on template
    position = models.JSONField(
        default=dict,
        blank=True,
        help_text='Field position: {x, y, width, height}'
    )
    
    # Display order
    order = models.PositiveIntegerField(
        default=0,
        help_text='Display order of field'
    )
    
    class Meta:
        db_table = 'template_fields'
        verbose_name = 'Template Field'
        verbose_name_plural = 'Template Fields'
        ordering = ['order', 'field_name']
        indexes = [
            models.Index(fields=['template', 'order']),
        ]
        unique_together = [['template', 'field_name']]
    
    def __str__(self):
        return f"{self.template.name} - {self.label}"
