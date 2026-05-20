"""Backward-compatible facade for admin organization services."""

from .admin import (
    get_pending_applications,
    get_organizations_by_status,
    approve_organization,
    reject_organization,
    suspend_organization,
    reactivate_organization,
    add_member,
    remove_member,
    change_member_role,
    get_organization_details,
)

__all__ = [
    'get_pending_applications',
    'get_organizations_by_status',
    'approve_organization',
    'reject_organization',
    'suspend_organization',
    'reactivate_organization',
    'add_member',
    'remove_member',
    'change_member_role',
    'get_organization_details',
]
