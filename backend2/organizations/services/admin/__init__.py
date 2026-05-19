"""Admin organization management services.

Fix 1-10: Unified approval, clean state machine, proper audit trails.
"""

from .list_queries import (
    get_pending_applications,
    get_organizations_by_status,
    PENDING_STATUSES,
)
from .approve import approve_organization
from .reject import reject_organization
from .suspend import suspend_organization
from .reactivate import reactivate_organization
from .members import add_member, remove_member, change_member_role, _disable_all_members
from .detail import get_organization_details

__all__ = [
    'get_pending_applications',
    'get_organizations_by_status',
    'PENDING_STATUSES',
    'approve_organization',
    'reject_organization',
    'suspend_organization',
    'reactivate_organization',
    'add_member',
    'remove_member',
    'change_member_role',
    '_disable_all_members',
    'get_organization_details',
]
