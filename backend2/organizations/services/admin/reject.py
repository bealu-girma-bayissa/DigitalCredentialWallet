"""Reject organization applications — with full audit trail.

Fix 2: Status state machine — under_review → rejected.
Fix 7: Audit logs written to both admin_audit_logs and registration_audit_logs.
Fix 9: Rejection reason is required, saved everywhere.
"""

from django.db import transaction
from django.utils import timezone

from ...models import Organization, RegistrationAuditLog


@transaction.atomic
def reject_organization(admin_user, organization_id, reason):
    """
    Reject an organization application.

    Raises ValueError if reason is empty.
    """
    if not reason or not reason.strip():
        raise ValueError("Rejection reason is required.")

    org = Organization.objects.select_for_update().get(id=organization_id)
    org.status = 'rejected'
    org.is_active = False
    org.rejection_reason = reason.strip()
    org.rejected_at = timezone.now()
    org.application_reviewed_at = timezone.now()
    org.reviewed_by = admin_user
    org.save()

    # Disable all members
    from .members import _disable_all_members
    _disable_all_members(org, reason='Organization application rejected')

    # Registration audit log
    RegistrationAuditLog.objects.create(
        organization=org,
        action='rejected',
        description=f'Organization rejected by {admin_user.email}. Reason: {reason}',
        performed_by=admin_user,
        ip_address=None,
    )

    # Admin audit log (Fix 7)
    from admin_portal.models import AdminAuditLog
    AdminAuditLog.objects.create(
        admin_user=admin_user,
        action_type=AdminAuditLog.ActionType.ISSUER_REVOKED,
        related_object_type='Organization',
        related_object_id=org.id,
        description=f'Organization rejected. Reason: {reason}',
    )

    # Send rejection notification
    try:
        from django.core.mail import send_mail
        from django.conf import settings
        if org.official_email:
            send_mail(
                subject=f'Organization Application Rejected — {org.name}',
                message=(
                    f'Your organization "{org.name}" application has been rejected.\n\n'
                    f'Reason: {reason}\n\n'
                    f'If you would like to appeal, please contact support.'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[org.official_email],
                fail_silently=True,
            )
    except Exception:
        pass

    return org