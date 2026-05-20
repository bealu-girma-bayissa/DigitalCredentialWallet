from django.contrib import admin
from .models import Organization, OrganizationMember, OrganizationType


@admin.register(OrganizationType)
class OrganizationTypeAdmin(admin.ModelAdmin):
    """Admin interface for managing organization types."""
    list_display = ['name', 'is_active', 'get_org_count', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    readonly_fields = ['id', 'created_at', 'updated_at', 'get_org_count']
    fieldsets = (
        ('Basic Information', {
            'fields': ('id', 'name', 'description')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Statistics', {
            'fields': ('get_org_count',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_org_count(self, obj):
        """Show number of organizations using this type."""
        return obj.organizations.count()
    get_org_count.short_description = 'Organizations Using This Type'

    def get_queryset(self, request):
        """Optimize queryset with organization count."""
        queryset = super().get_queryset(request)
        return queryset.prefetch_related('organizations')


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ['name', 'organization_type', 'registration_role', 'status', 'is_active', 'created_at']
    list_filter = ['is_active', 'organization_type', 'registration_role', 'status', 'created_at']
    search_fields = ['name', 'organization_did', 'official_email']
    readonly_fields = ['id', 'organization_did', 'created_at', 'updated_at', 'application_submitted_at']
    fieldsets = (
        ('Organization Information', {
            'fields': ('id', 'name', 'organization_type', 'registration_role', 'official_email', 'official_phone')
        }),
        ('Location', {
            'fields': ('country', 'city', 'address', 'website_url')
        }),
        ('Registration Details', {
            'fields': ('registration_number', 'organization_did')
        }),
        ('Status & Verification', {
            'fields': ('status', 'is_active', 'verification_type', 'verified_by', 'verification_timestamp', 'verification_notes')
        }),
        ('Use Case', {
            'fields': ('use_case_description', 'document_types', 'volume_per_month'),
            'classes': ('collapse',)
        }),
        ('Authorization', {
            'fields': ('is_authorized_representative', 'authorization_timestamp'),
            'classes': ('collapse',)
        }),
        ('API Credentials', {
            'fields': ('api_client_id', 'api_client_secret', 'sandbox_enabled', 'production_enabled'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'application_submitted_at'),
            'classes': ('collapse',)
        }),
        ('Owner', {
            'fields': ('created_by',),
            'classes': ('collapse',)
        }),
    )


@admin.register(OrganizationMember)
class OrganizationMemberAdmin(admin.ModelAdmin):
    list_display = ['user', 'organization', 'role_in_org', 'is_active', 'joined_at']
    list_filter = ['role_in_org', 'is_active', 'joined_at']
    search_fields = ['user__email', 'organization__name']

