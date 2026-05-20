"""Admin organization list queries.

Fix 2: Clean status state machine — only submitted and under_review are pending.
Fix 6: Pending list shows only orgs waiting for a decision.
"""

from django.db.models import Q

from ...models import Organization

# Statuses shown in the admin "Pending" tab (Fix 6)
# Only submitted and under_review appear in pending queue.
# draft status is never shown in admin pending list.
PENDING_STATUSES = ('submitted', 'under_review')


def _base_queryset():
    return Organization.objects.select_related('organization_type', 'created_by')


def get_pending_applications():
    """
    Fix 6: Organizations awaiting admin review.

    Shows exactly:
    → status = submitted OR status = under_review
    → Exclude status = draft always
    → Exclude status = approved, rejected, suspended
    → Sort by submitted date oldest first
    """
    return _base_queryset().filter(
        status__in=PENDING_STATUSES,
    ).order_by('application_submitted_at', 'created_at')  # oldest first


def get_organizations_by_status(status_key: str):
    """Return organizations for admin list tabs."""
    qs = _base_queryset()
    if status_key == 'pending':
        return get_pending_applications()
    if status_key == 'approved':
        return qs.filter(status='approved').order_by('-application_reviewed_at', '-created_at')
    if status_key == 'rejected':
        return qs.filter(status='rejected').order_by('-rejected_at', '-created_at')
    if status_key == 'suspended':
        return qs.filter(status='suspended').order_by('-updated_at')
    return qs.order_by('-created_at')
