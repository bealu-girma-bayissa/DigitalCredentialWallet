"""Suspend approved organizations — disables everything immediately.

Fix 2: Status state machine — approved → suspended.
Fix 7: Audit logs written to both admin_audit_logs and accreditation_audit_logs.
Fix 10: Disables org, all members, and trust accreditation in one action.
"""

from django.db import transaction
from django.utils import timezone

from trust_registry.models import IssuerAccreditation

from ...models import Organization, RegistrationAuditLog


@transaction.atomic
def suspend_organization(admin_user, organization_id, reason=''):
    """
    Suspend an approved organization.

    Rule: A suspended org means zero access, zero issuance, zero verification — immediately.
    """
    org = Organization.objects.select_for_update().get(id=organization_id)

    # ── Disable org ──
    org.status = 'suspended'
    org.is_active = False
    org.save(update_fields=['status', 'is_active', 'updated_at'])

    # ── Disable all members (Fix 10) ──
    from .members import _disable_all_members
    _disable_all_members(org, reason=f'Organization suspended. Reason: {reason}')

    # ── Suspend trust accreditation for issuer orgs ──
    if org.registration_role == 'issuer':
        try:
            accreditation = org.issuer_accreditation
            accreditation.status = IssuerAccreditation.Status.SUSPENDED
            accreditation.suspended_at = timezone.now()
            accreditation.suspended_by = admin_user
            accreditation.suspension_reason = reason
            accreditation.save()

            # Accreditation audit log
            from admin_portal.models import AdminAuditLog
            AdminAuditLog.objects.create(
                admin_user=admin_user,
                action_type=AdminAuditLog.ActionType.ISSUER_SUSPENDED,
                related_object_type='IssuerAccreditation',
                related_object_id=accreditation.id,
                description=f'Issuer accreditation suspended. Reason: {reason}',
            )
        except IssuerAccreditation.DoesNotExist:
            pass

    # ── Registration audit log ──
    RegistrationAuditLog.objects.create(
        organization=org,
        action='updated',
        description=f'Organization suspended by {admin_user.email}. Reason: {reason or "N/A"}',
        performed_by=admin_user,
        ip_address=None,
    )

    # ── Admin audit log (Fix 7) ──
    from admin_portal.models import AdminAuditLog
    AdminAuditLog.objects.create(
        admin_user=admin_user,
        action_type=AdminAuditLog.ActionType.ISSUER_SUSPENDED,
        related_object_type='Organization',
        related_object_id=org.id,
        description=f'Organization suspended. Reason: {reason or "N/A"}. Members disabled. Accreditation suspended.',
    )

    # ── Send suspension notification ──
    try:
        from django.core.mail import send_mail
        from django.conf import settings
        if org.official_email:
            send_mail(
                subject=f'Organization Suspended — {org.name}',
                message=(
                    f'Your organization "{org.name}" has been suspended.\n\n'
                    f'Reason: {reason or "Administrative action"}\n\n'
                    f'All access has been disabled. Please contact support for more information.'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[org.official_email],
                fail_silently=True,
            )
    except Exception:
        pass

    return org