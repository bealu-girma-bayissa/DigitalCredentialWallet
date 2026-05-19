"""Reactivate rejected or suspended organizations — puts back in review queue.

Fix 2: Status state machine — suspended → submitted (back to review queue).
Fix 7: Audit logs written to both admin_audit_logs and registration_audit_logs.
"""

from django.db import transaction

from ...models import Organization, RegistrationAuditLog


@transaction.atomic
def reactivate_organization(admin_user, organization_id):
    """
    Reactivate a suspended or rejected organization back into the review queue.

    Fix 2 rule: On reactivate → status=submitted, is_active=true, goes back to review queue.
    """
    org = Organization.objects.select_for_update().get(id=organization_id)
    org.status = 'submitted'
    org.is_active = True
    org.rejection_reason = ''  # Clear old rejection reason
    org.save(update_fields=['status', 'is_active', 'rejection_reason', 'updated_at'])

    # Registration audit log
    RegistrationAuditLog.objects.create(
        organization=org,
        action='updated',
        description=f'Organization reactivated for review by {admin_user.email}',
        performed_by=admin_user,
        ip_address=None,
    )

    # Admin audit log (Fix 7)
    from admin_portal.models import AdminAuditLog
    AdminAuditLog.objects.create(
        admin_user=admin_user,
        action_type=AdminAuditLog.ActionType.USER_REACTIVATED,
        related_object_type='Organization',
        related_object_id=org.id,
        description=f'Organization reactivated for review.',
    )

    return org