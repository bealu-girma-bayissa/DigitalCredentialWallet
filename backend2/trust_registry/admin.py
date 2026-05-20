"""
Trust Registry Admin Interface
"""

from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.db.models import Q

from .models import (
    IssuerAccreditation,
    CredentialTypeAuthorization,
    VerifierAuthorization,
    AccreditationAuditLog,
)


@admin.register(IssuerAccreditation)
class IssuerAccreditationAdmin(admin.ModelAdmin):
    """Admin interface for IssuerAccreditation."""
    
    list_display = (
        'organization_name',
        'issuer_did_short',
        'status_badge',
        'accreditation_level',
        'trust_score',
        'valid_until_display',
        'is_valid_badge',
    )
    list_filter = (
        'status',
        'accreditation_type',
        'accreditation_level',
        'created_at',
        'valid_until',
    )
    search_fields = (
        'organization__name',
        'issuer_did',
    )
    readonly_fields = (
        'id',
        'created_at',
        'updated_at',
        'issued_at',
        'suspended_at',
        'revoked_at',
    )
    
    fieldsets = (
        ('Organization', {
            'fields': ('organization', 'issuer_did')
        }),
        ('Accreditation Details', {
            'fields': (
                'status',
                'accreditation_type',
                'accreditation_level',
                'trust_score',
            )
        }),
        ('Validity Period', {
            'fields': ('issued_at', 'valid_from', 'valid_until')
        }),
        ('Accreditation', {
            'fields': ('accredited_by', 'accreditation_notes', 'accreditation_metadata')
        }),
        ('Suspension', {
            'fields': ('suspended_at', 'suspended_by', 'suspension_reason'),
            'classes': ('collapse',)
        }),
        ('Revocation', {
            'fields': ('revoked_at', 'revoked_by', 'revocation_reason'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def organization_name(self, obj):
        return obj.organization.name
    organization_name.short_description = 'Organization'
    
    def issuer_did_short(self, obj):
        return obj.issuer_did[:50] + '...' if len(obj.issuer_did) > 50 else obj.issuer_did
    issuer_did_short.short_description = 'Issuer DID'
    
    def status_badge(self, obj):
        colors = {
            'pending': '#FFA500',
            'approved': '#008000',
            'suspended': '#FF6347',
            'revoked': '#000000',
            'expired': '#808080',
        }
        color = colors.get(obj.status, '#808080')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def valid_until_display(self, obj):
        return obj.valid_until.strftime('%Y-%m-%d')
    valid_until_display.short_description = 'Valid Until'
    
    def is_valid_badge(self, obj):
        if obj.is_valid():
            return format_html(
                '<span style="background-color: #008000; color: white; padding: 3px 10px; border-radius: 3px;">Valid</span>'
            )
        else:
            return format_html(
                '<span style="background-color: #FF6347; color: white; padding: 3px 10px; border-radius: 3px;">Invalid</span>'
            )
    is_valid_badge.short_description = 'Valid'


@admin.register(CredentialTypeAuthorization)
class CredentialTypeAuthorizationAdmin(admin.ModelAdmin):
    """Admin interface for CredentialTypeAuthorization."""
    
    list_display = (
        'issuer_name',
        'credential_type_name',
        'status_badge',
        'issuances_this_month',
        'max_issuances_per_month',
        'valid_until_display',
        'can_issue_badge',
    )
    list_filter = (
        'status',
        'created_at',
        'valid_until',
    )
    search_fields = (
        'issuer_accreditation__organization__name',
        'credential_type__name',
    )
    readonly_fields = (
        'id',
        'created_at',
        'updated_at',
        'issuances_this_month',
        'total_issuances',
    )
    
    fieldsets = (
        ('Authorization Details', {
            'fields': ('issuer_accreditation', 'credential_type', 'status')
        }),
        ('Validity Period', {
            'fields': ('valid_from', 'valid_until')
        }),
        ('Issuance Limits', {
            'fields': (
                'max_issuances_per_month',
                'issuances_this_month',
                'total_issuances',
            )
        }),
        ('Authorization', {
            'fields': ('authorized_by', 'authorization_notes', 'authorization_metadata')
        }),
        ('Suspension', {
            'fields': ('suspended_at', 'suspended_by', 'suspension_reason'),
            'classes': ('collapse',)
        }),
        ('Revocation', {
            'fields': ('revoked_at', 'revoked_by', 'revocation_reason'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def issuer_name(self, obj):
        return obj.issuer_accreditation.organization.name
    issuer_name.short_description = 'Issuer'
    
    def credential_type_name(self, obj):
        return obj.credential_type.name
    credential_type_name.short_description = 'Credential Type'
    
    def status_badge(self, obj):
        colors = {
            'pending': '#FFA500',
            'approved': '#008000',
            'suspended': '#FF6347',
            'revoked': '#000000',
        }
        color = colors.get(obj.status, '#808080')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def valid_until_display(self, obj):
        return obj.valid_until.strftime('%Y-%m-%d')
    valid_until_display.short_description = 'Valid Until'
    
    def can_issue_badge(self, obj):
        if obj.can_issue():
            return format_html(
                '<span style="background-color: #008000; color: white; padding: 3px 10px; border-radius: 3px;">Can Issue</span>'
            )
        else:
            return format_html(
                '<span style="background-color: #FF6347; color: white; padding: 3px 10px; border-radius: 3px;">Cannot Issue</span>'
            )
    can_issue_badge.short_description = 'Can Issue'


@admin.register(VerifierAuthorization)
class VerifierAuthorizationAdmin(admin.ModelAdmin):
    """Admin interface for VerifierAuthorization."""
    
    list_display = (
        'organization_name',
        'verifier_did_short',
        'status_badge',
        'verification_scope',
        'verifications_today',
        'max_verifications_per_day',
        'valid_until_display',
        'can_verify_badge',
    )
    list_filter = (
        'status',
        'verification_scope',
        'created_at',
        'valid_until',
    )
    search_fields = (
        'organization__name',
        'verifier_did',
    )
    readonly_fields = (
        'id',
        'created_at',
        'updated_at',
        'issued_at',
        'verifications_today',
        'total_verifications',
    )
    
    fieldsets = (
        ('Organization', {
            'fields': ('organization', 'verifier_did')
        }),
        ('Authorization Details', {
            'fields': ('status', 'verification_scope')
        }),
        ('Validity Period', {
            'fields': ('issued_at', 'valid_from', 'valid_until')
        }),
        ('Verification Limits', {
            'fields': (
                'max_verifications_per_day',
                'verifications_today',
                'total_verifications',
            )
        }),
        ('Authorization', {
            'fields': ('authorized_by', 'authorization_notes', 'authorization_metadata')
        }),
        ('Suspension', {
            'fields': ('suspended_at', 'suspended_by', 'suspension_reason'),
            'classes': ('collapse',)
        }),
        ('Revocation', {
            'fields': ('revoked_at', 'revoked_by', 'revocation_reason'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def organization_name(self, obj):
        return obj.organization.name
    organization_name.short_description = 'Organization'
    
    def verifier_did_short(self, obj):
        return obj.verifier_did[:50] + '...' if len(obj.verifier_did) > 50 else obj.verifier_did
    verifier_did_short.short_description = 'Verifier DID'
    
    def status_badge(self, obj):
        colors = {
            'pending': '#FFA500',
            'approved': '#008000',
            'suspended': '#FF6347',
            'revoked': '#000000',
        }
        color = colors.get(obj.status, '#808080')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def valid_until_display(self, obj):
        return obj.valid_until.strftime('%Y-%m-%d')
    valid_until_display.short_description = 'Valid Until'
    
    def can_verify_badge(self, obj):
        if obj.can_verify():
            return format_html(
                '<span style="background-color: #008000; color: white; padding: 3px 10px; border-radius: 3px;">Can Verify</span>'
            )
        else:
            return format_html(
                '<span style="background-color: #FF6347; color: white; padding: 3px 10px; border-radius: 3px;">Cannot Verify</span>'
            )
    can_verify_badge.short_description = 'Can Verify'


@admin.register(AccreditationAuditLog)
class AccreditationAuditLogAdmin(admin.ModelAdmin):
    """Admin interface for AccreditationAuditLog."""
    
    list_display = (
        'action_badge',
        'entity_name',
        'description_short',
        'performed_by_email',
        'created_at_display',
    )
    list_filter = (
        'action',
        'created_at',
    )
    search_fields = (
        'description',
        'performed_by__email',
    )
    readonly_fields = (
        'id',
        'created_at',
        'old_values_display',
        'new_values_display',
    )
    
    fieldsets = (
        ('Audit Details', {
            'fields': ('action', 'description')
        }),
        ('Entity', {
            'fields': ('issuer_accreditation', 'verifier_authorization')
        }),
        ('Changes', {
            'fields': ('old_values_display', 'new_values_display')
        }),
        ('Audit Trail', {
            'fields': ('performed_by', 'ip_address', 'created_at')
        }),
    )
    
    def action_badge(self, obj):
        colors = {
            'created': '#0066CC',
            'approved': '#008000',
            'suspended': '#FF6347',
            'revoked': '#000000',
            'updated': '#FFA500',
            'renewed': '#9370DB',
            'cred_type_added': '#008000',
            'cred_type_removed': '#FF6347',
        }
        color = colors.get(obj.action, '#808080')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_action_display()
        )
    action_badge.short_description = 'Action'
    
    def entity_name(self, obj):
        if obj.issuer_accreditation:
            return f"Issuer: {obj.issuer_accreditation.organization.name}"
        elif obj.verifier_authorization:
            return f"Verifier: {obj.verifier_authorization.organization.name}"
        return "Unknown"
    entity_name.short_description = 'Entity'
    
    def description_short(self, obj):
        return obj.description[:100] + '...' if len(obj.description) > 100 else obj.description
    description_short.short_description = 'Description'
    
    def performed_by_email(self, obj):
        return obj.performed_by.email if obj.performed_by else 'System'
    performed_by_email.short_description = 'Performed By'
    
    def created_at_display(self, obj):
        return obj.created_at.strftime('%Y-%m-%d %H:%M:%S')
    created_at_display.short_description = 'Created At'
    
    def old_values_display(self, obj):
        import json
        return format_html('<pre>{}</pre>', json.dumps(obj.old_values, indent=2))
    old_values_display.short_description = 'Old Values'
    
    def new_values_display(self, obj):
        import json
        return format_html('<pre>{}</pre>', json.dumps(obj.new_values, indent=2))
    new_values_display.short_description = 'New Values'
