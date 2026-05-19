"""Approve organization applications — single unified approval service.

Fix 1: One approval path everywhere (dashboard + orgs page).
Fix 3: Auto-create trust registry accreditation on approval.
Fix 4: Activate ALL members fully on approval.
"""

import secrets
import uuid
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model

from identity.services.registration_service import activate_user_after_org_approval
from trust_registry.models import IssuerAccreditation, CredentialTypeAuthorization
from dids.models import DID
from credentials.models import CredentialType

from ...models import Organization, OrganizationMember, RegistrationAuditLog

User = get_user_model()

TRUST_LEVEL_MAP = {
    'low': (IssuerAccreditation.AccreditationType.LIMITED, 1),
    'medium': (IssuerAccreditation.AccreditationType.PROVISIONAL, 3),
    'high': (IssuerAccreditation.AccreditationType.FULL, 5),
}


def _issuer_did_for_org(org: Organization) -> str:
    if org.organization_did:
        return org.organization_did
    if org.website_url:
        domain = org.website_url.replace('https://', '').replace('http://', '').split('/')[0]
        return f'did:web:{domain}:issuer:{org.id}'
    return f'did:web:platform.local:issuer:{org.id}'


def _auto_generate_system_dids(org: Organization):
    """Auto-generate system-managed DIDs when an organization is approved."""
    web_did_string = _issuer_did_for_org(org)
    DID.objects.get_or_create(
        did_string=web_did_string,
        defaults={
            'method': 'web',
            'owner_organization': org,
            'is_published': True,
            'published_at': timezone.now(),
            'metadata': {
                'system_generated': True,
                'generated_at': timezone.now().isoformat(),
                'purpose': 'organization_identity',
            }
        }
    )
    key_did_string = f'did:key:z6Mk{org.id.hex[:12]}'
    DID.objects.get_or_create(
        did_string=key_did_string,
        defaults={
            'method': 'key',
            'owner_organization': org,
            'is_published': True,
            'published_at': timezone.now(),
            'metadata': {
                'system_generated': True,
                'generated_at': timezone.now().isoformat(),
                'purpose': 'crypto_operations',
            }
        }
    )


def _activate_members(org: Organization, admin_user):
    """Fix 4: Fully activate all organization members."""
    role_map = {'issuer': 'issuer', 'verifier': 'verifier'}
    target_role = role_map.get(org.registration_role, 'holder')

    for member in OrganizationMember.objects.filter(organization=org):
        member.can_act = True
        member.is_active = True
        member.save(update_fields=['can_act', 'is_active'])

        user = member.user
        if user:
            user.is_active = True
            user.role = target_role
            user.organization_id = org.id
            user.save(update_fields=['is_active', 'role', 'organization_id'])

            activate_user_after_org_approval(user.id)


def _send_approval_notification(org: Organization):
    """Fix 1 step 12: Send approval notification to org contact email."""
    try:
        from django.core.mail import send_mail
        from django.conf import settings

        subject = f'[{org.registration_role.upper()}] Organization Approved — {org.name}'
        message = (
            f'Your organization "{org.name}" has been approved as a {org.registration_role} '
            f'in the National Digital Credential Ecosystem.\n\n'
            f'Trust Level: {org.trust_level or "medium"}\n'
            f'API Client ID: {org.api_client_id or "N/A"}\n\n'
            f'Your members can now log in and access the {org.registration_role} portal.\n\n'
            f'— Admin Portal'
        )
        if org.official_email:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[org.official_email],
                fail_silently=True,
            )
    except Exception:
        pass  # Notification is best-effort


@transaction.atomic
def approve_organization(admin_user, organization_id, trust_level='medium', notes=''):
    """Fix 1: Single unified approval — all 12 steps in one atomic action.

    Step 1  → Set organization status to approved
    Step 2  → Set organization is_active to true
    Step 3  → Generate API client ID and secret for the org
    Step 4  → Set issuer_status to approved
    Step 5  → Create issuer accreditation record in trust registry
    Step 6  → Set trust level (low / medium / high) on accreditation
    Step 7  → Activate all organization members
    Step 8  → Set each member user role to issuer or verifier
    Step 9  → Set each member registration step to complete
    Step 10 → Write one record to admin audit log
    Step 11 → Write one record to registration audit log
    Step 12 → Send approval notification to org contact email
    """
    org = Organization.objects.select_for_update().get(id=organization_id)

    # ── Steps 1-4: Org state ──
    api_client_id = f'client_{uuid.uuid4().hex[:16]}'
    api_client_secret = secrets.token_urlsafe(32)

    org.status = 'approved'                        # Step 1
    org.is_active = True                            # Step 2
    org.issuer_status = 'approved'                  # Step 4
    org.trust_level = trust_level if trust_level in ('low', 'medium', 'high') else 'medium'
    org.application_reviewed_at = timezone.now()
    org.reviewed_by = admin_user                    # Step (reviewed_by is FK, not reviewed_by_id)
    org.api_client_id = api_client_id               # Step 3
    org.api_client_secret = api_client_secret       # Step 3
    org.sandbox_enabled = True
    if not org.organization_did or org.organization_did == '':
        org.organization_did = _issuer_did_for_org(org)
    org.save()

    # Auto-generate system DIDs
    _auto_generate_system_dids(org)

    # ── Steps 5-6: Trust registry accreditation ──
    if org.registration_role == 'issuer':
        org.approve_as_issuer(admin_user)
        acc_type, acc_level = TRUST_LEVEL_MAP.get(org.trust_level, TRUST_LEVEL_MAP['medium'])
        issuer_did = _issuer_did_for_org(org)

        # Step 5: Create/modify the accreditation record
        accreditation, created = IssuerAccreditation.objects.update_or_create(
            organization=org,
            defaults={
                'issuer_did': issuer_did,
                'status': IssuerAccreditation.Status.APPROVED,    # Step 5
                'accreditation_type': acc_type,
                'accreditation_level': acc_level,                 # Step 6
                'trust_score': 0.5 + (acc_level * 0.1),
                'valid_from': timezone.now(),
                'valid_until': timezone.now() + timedelta(days=365),
                'accredited_by': admin_user,
                'accreditation_notes': notes or '',
            },
        )

        # Step 5b: Auto-authorise all active credential types
        credential_types = CredentialType.objects.filter(is_active=True)
        for ct in credential_types:
            CredentialTypeAuthorization.objects.get_or_create(
                issuer_accreditation=accreditation,
                credential_type=ct,
                defaults={
                    'status': 'approved',
                    'valid_from': timezone.now(),
                    'valid_until': timezone.now() + timedelta(days=365),
                },
            )

    # ── Steps 7-9: Member activation ──
    _activate_members(org, admin_user)

    # ── Step 10: Admin audit log ──
    from admin_portal.models import AdminAuditLog
    AdminAuditLog.objects.create(
        admin_user=admin_user,
        action_type=AdminAuditLog.ActionType.ISSUER_APPROVED,
        related_object_type='Organization',
        related_object_id=org.id,
        description=(
            f'Organization approved. Trust level: {org.trust_level}. '
            f'Accreditation: {"created" if org.registration_role == "issuer" else "N/A"}. '
            f'API credentials generated. Members activated.'
        ),
    )

    # ── Step 11: Registration audit log ──
    RegistrationAuditLog.objects.create(
        organization=org,
        action='approved',
        description=(
            f'Organization approved by {admin_user.email}. '
            f'Trust level: {org.trust_level}. '
            f'API credentials generated. Members activated. '
            f'System DIDs auto-provisioned.'
        ),
        performed_by=admin_user,
        ip_address=None,
    )

    # ── Step 12: Send notification ──
    _send_approval_notification(org)

    return org