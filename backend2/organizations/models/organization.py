from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class OrganizationType(models.Model):
    """Admin-managed organization categories.

    Organization types are used for categorization only. Issuing/verifying
    capability is determined by the roles assigned to organization members.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'organization_types'
        verbose_name = 'Organization Type'
        verbose_name_plural = 'Organization Types'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Organization(models.Model):
    """Organization entity with DID + keys."""
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('suspended', 'Suspended'),
        ('account_creation', 'Account Creation'),
        ('org_details', 'Organization Details'),
        ('use_case', 'Use Case Definition'),
        ('authorization', 'Authorization Confirmation'),
        ('submitted', 'Application Submitted'),
        ('under_review', 'Under Review'),
        ('verified', 'Verified'),
        ('legal_agreement', 'Legal Agreement'),
        ('api_provisioning', 'API Provisioning'),
        ('testing', 'Testing Phase'),
        ('sandbox_enabled', 'Sandbox Enabled'),
        ('production_enabled', 'Production Enabled'),
    ]
    TRUST_LEVEL_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High')
    ]
    ROLE_CHOICES = [
        ('issuer', 'Issuer'),
        ('verifier', 'Verifier'),
    ]
    VERIFICATION_TYPE_CHOICES = [
        ('manual', 'Manual Verification'),
        ('automated', 'Automated Verification'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    organization_type = models.ForeignKey(
        OrganizationType,
        on_delete=models.PROTECT,
        related_name='organizations'
    )
    organization_did = models.CharField(max_length=255, unique=True, db_index=True)
    public_key = models.TextField()
    private_key_encrypted = models.TextField()
    is_active = models.BooleanField(default=True)
    
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending')
    trust_level = models.CharField(max_length=20, choices=TRUST_LEVEL_CHOICES, default='low')
    official_email = models.EmailField(null=True, blank=True)
    official_phone = models.CharField(max_length=20, null=True, blank=True)
    country = models.CharField(max_length=100, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    website_url = models.URLField(null=True, blank=True)
    registration_number = models.CharField(max_length=100, null=True, blank=True)
    
    # Registration role (issuer or verifier)
    registration_role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='issuer', null=True, blank=True)
    
    # For verifiers: verification type
    verification_type = models.CharField(
        max_length=20,
        choices=VERIFICATION_TYPE_CHOICES,
        default='manual',
        null=True,
        blank=True
    )
    
    # Use case details
    use_case_description = models.TextField(null=True, blank=True)
    document_types = models.JSONField(default=list, blank=True)  # For issuer: types of docs
    volume_per_month = models.IntegerField(null=True, blank=True)
    
    # Authorization
    is_authorized_representative = models.BooleanField(default=False)
    authorization_timestamp = models.DateTimeField(null=True, blank=True)
    organization_role = models.CharField(max_length=100, null=True, blank=True)  # Admin, Tech Lead, etc.
    
    # Legal agreement
    legal_agreement_accepted = models.BooleanField(default=False)
    legal_agreement_timestamp = models.DateTimeField(null=True, blank=True)
    legal_agreement_ip = models.GenericIPAddressField(null=True, blank=True)
    
    # API credentials
    api_client_id = models.CharField(max_length=255, null=True, blank=True, unique=True)
    api_client_secret = models.CharField(max_length=255, null=True, blank=True)
    sandbox_enabled = models.BooleanField(default=False)
    production_enabled = models.BooleanField(default=False)
    
    # Verification notes
    verification_notes = models.TextField(null=True, blank=True)
    verification_timestamp = models.DateTimeField(null=True, blank=True)
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='verified_organizations'
    )
    
    application_submitted_at = models.DateTimeField(null=True, blank=True)
    application_reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_organizations'
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_organizations',
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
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
    
    class Meta:
        db_table = 'organizations'
        verbose_name = 'Organization'
        verbose_name_plural = 'Organizations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['issuer_status']),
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


class OTPVerification(models.Model):
    """OTP verification for email and phone during registration."""
    
    TYPE_CHOICES = [
        ('email', 'Email'),
        ('phone', 'Phone'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('verified', 'Verified'),
        ('expired', 'Expired'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='otp_verifications'
    )
    
    verification_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    contact_value = models.CharField(max_length=255)  # email or phone
    otp_code = models.CharField(max_length=6)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    attempts = models.IntegerField(default=0)
    max_attempts = models.IntegerField(default=3)
    
    created_at = models.DateTimeField(default=timezone.now)
    verified_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField()
    
    class Meta:
        db_table = 'otp_verifications'
        verbose_name = 'OTP Verification'
        verbose_name_plural = 'OTP Verifications'
    
    def __str__(self):
        return f"{self.get_verification_type_display()} - {self.contact_value}"
    
    def is_expired(self):
        return timezone.now() > self.expires_at
    
    def is_valid_for_verification(self):
        return (
            self.status == 'pending' and
            not self.is_expired() and
            self.attempts < self.max_attempts
        )


class RegistrationDocument(models.Model):
    """Documents uploaded during registration."""
    
    DOCUMENT_TYPE_CHOICES = [
        ('business_license', 'Business License'),
        ('authorization_letter', 'Authorization Letter'),
        ('registration_certificate', 'Registration Certificate'),
        ('tax_certificate', 'Tax Certificate'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='registration_documents'
    )
    
    document_type = models.CharField(max_length=50, choices=DOCUMENT_TYPE_CHOICES)
    file_url = models.URLField()
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()  # in bytes
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    uploaded_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'registration_documents'
        verbose_name = 'Registration Document'
        verbose_name_plural = 'Registration Documents'
    
    def __str__(self):
        return f"{self.get_document_type_display()} - {self.file_name}"


class RegistrationAuditLog(models.Model):
    """Audit trail for registration process."""
    
    ACTION_CHOICES = [
        ('created', 'Profile Created'),
        ('updated', 'Profile Updated'),
        ('submitted', 'Application Submitted'),
        ('reviewed', 'Application Reviewed'),
        ('verified', 'Verified'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('api_generated', 'API Credentials Generated'),
        ('legal_accepted', 'Legal Agreement Accepted'),
        ('otp_sent', 'OTP Sent'),
        ('otp_verified', 'OTP Verified'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='audit_logs'
    )
    
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    description = models.TextField()
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'registration_audit_logs'
        verbose_name = 'Registration Audit Log'
        verbose_name_plural = 'Registration Audit Logs'
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.get_action_display()} - {self.organization.name}"


class OrganizationMember(models.Model):
    """Links users to organizations with specific roles."""

    # Keep these string constants for backward compatibility.
    ISSUER_STAFF = 'issuer_staff'
    VERIFIER_STAFF = 'verifier_staff'
    MANAGER = 'manager'

    class RoleInOrg(models.TextChoices):
        ISSUER_STAFF = 'issuer_staff', 'Issuer Staff'
        VERIFIER_STAFF = 'verifier_staff', 'Verifier Staff'
        MANAGER = 'manager', 'Manager'
    
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='organization_memberships'
    )
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='members'
    )
    role_in_org = models.CharField(max_length=50, choices=RoleInOrg.choices)
    can_act = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'organization_members'
        verbose_name = 'Organization Member'
        verbose_name_plural = 'Organization Members'
        unique_together = [['organization', 'user']]
    
    def __str__(self):
        return f"{self.user.email} - {self.organization.name} ({self.role_in_org})"
