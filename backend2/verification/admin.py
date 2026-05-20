"""
Admin configuration for verification models.
"""

from django.contrib import admin
from verification.models import VerifierProfile, VerificationHistory, VerificationRevocationReason


@admin.register(VerifierProfile)
class VerifierProfileAdmin(admin.ModelAdmin):
    list_display = ('organization_name', 'verifier_type', 'contact_email', 'total_verifications', 'is_active', 'created_at')
    list_filter = ('verifier_type', 'is_active', 'created_at')
    search_fields = ('organization_name', 'contact_email', 'user__email')
    readonly_fields = ('id', 'total_verifications', 'created_at', 'updated_at')
    fieldsets = (
        ('User', {
            'fields': ('user', 'id')
        }),
        ('Organization Info', {
            'fields': ('organization_name', 'verifier_type', 'purpose')
        }),
        ('Contact', {
            'fields': ('contact_email', 'contact_phone')
        }),
        ('Statistics', {
            'fields': ('total_verifications',)
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(VerificationHistory)
class VerificationHistoryAdmin(admin.ModelAdmin):
    list_display = ('verifier', 'credential_title', 'holder_name', 'result', 'verification_method', 'verified_at')
    list_filter = ('result', 'verification_method', 'verified_at', 'credential_status')
    search_fields = ('verifier__organization_name', 'credential_title', 'holder_name', 'issuer_name')
    readonly_fields = ('id', 'verified_at')
    fieldsets = (
        ('Verifier', {
            'fields': ('verifier', 'id')
        }),
        ('Credential', {
            'fields': ('credential', 'credential_title', 'credential_status')
        }),
        ('Holder', {
            'fields': ('holder_name',)
        }),
        ('Issuer', {
            'fields': ('issuer_name', 'issuer_logo_url')
        }),
        ('Verification', {
            'fields': ('verified_at', 'verification_method', 'result')
        }),
        ('Dates', {
            'fields': ('credential_issued_at', 'credential_expires_at')
        }),
    )


@admin.register(VerificationRevocationReason)
class VerificationRevocationReasonAdmin(admin.ModelAdmin):
    list_display = ('credential', 'revoked_by', 'revoked_at')
    list_filter = ('revoked_at',)
    search_fields = ('credential__credential_uuid', 'reason')
    readonly_fields = ('id', 'revoked_at')
    fieldsets = (
        ('Credential', {
            'fields': ('credential', 'id')
        }),
        ('Revocation', {
            'fields': ('reason', 'revoked_by', 'revoked_at')
        }),
    )
