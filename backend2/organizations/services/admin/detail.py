"""Admin organization detail queries."""

from ...models import Organization


def get_organization_details(admin_user, organization_id):
    """Organization with members, documents, and audit logs."""
    return Organization.objects.select_related(
        'organization_type', 'created_by', 'reviewed_by', 'verified_by'
    ).prefetch_related(
        'members__user',
        'documents',
        'registration_documents',
        'audit_logs',
    ).get(id=organization_id)
