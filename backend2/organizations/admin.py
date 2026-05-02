from django.contrib import admin
from .models import Organization, OrganizationMember


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ['name', 'organization_type', 'is_active', 'created_at']
    list_filter = ['is_active', 'organization_type']
    search_fields = ['name', 'organization_did']
    readonly_fields = ['id', 'organization_did', 'created_at', 'updated_at']


@admin.register(OrganizationMember)
class OrganizationMemberAdmin(admin.ModelAdmin):
    list_display = ['user', 'organization', 'role_in_org', 'is_active', 'joined_at']
    list_filter = ['role_in_org', 'is_active']
    search_fields = ['user__email', 'organization__name']
