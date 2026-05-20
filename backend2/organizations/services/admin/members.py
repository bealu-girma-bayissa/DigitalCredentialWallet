"""Admin organization member management."""

from django.contrib.auth import get_user_model
from django.utils import timezone

from ...models import OrganizationMember

User = get_user_model()


def add_member(admin_user, organization_id, user_email, role):
    user = User.objects.get(email=user_email)
    member = OrganizationMember.objects.create(
        user=user,
        organization_id=organization_id,
        role_in_org=role,
        can_act=True,
        is_active=True,
    )
    user.organization_id = organization_id
    user.registration_step = 'complete'
    user.user_status = 'active'
    user.is_active = True
    user.save(update_fields=['organization_id', 'registration_step', 'user_status', 'is_active'])
    return member


def remove_member(admin_user, organization_id, user_id):
    OrganizationMember.objects.filter(
        organization_id=organization_id,
        user_id=user_id,
    ).delete()


def change_member_role(admin_user, organization_id, user_id, new_role):
    member = OrganizationMember.objects.get(
        organization_id=organization_id,
        user_id=user_id,
    )
    member.role_in_org = new_role
    member.save(update_fields=['role_in_org'])
    return member


def _disable_all_members(org, reason=''):
    """
    Fix 4 / Fix 10: Disable all members of an organization.
    Sets can_act=False, is_active=False and deactivates the user.
    """
    for member in OrganizationMember.objects.filter(organization=org):
        member.can_act = False
        member.is_active = False
        member.save(update_fields=['can_act', 'is_active'])

        user = member.user
        if user:
            user.is_active = False
            user.save(update_fields=['is_active'])
