from __future__ import annotations
import uuid
from django.utils import timezone
from django.contrib.auth import get_user_model
from ..models import Organization, OrganizationMember, OrganizationType

User = get_user_model()

class OrganizationService:
    """Base service for organization management."""

    def create_organization(self, admin_user, name, organization_type, **kwargs):
        """Create a new organization and assign admin_user as a manager."""
        org = Organization.objects.create(
            name=name,
            organization_type=organization_type,
            created_by=admin_user,
            organization_did=f"did:example:{uuid.uuid4().hex[:12]}",
            **kwargs
        )
        OrganizationMember.objects.create(
            user=admin_user,
            organization=org,
            role_in_org=OrganizationMember.RoleInOrg.MANAGER,
            can_act=True,
            is_active=True
        )
        return org

    def deactivate_organization(self, organization):
        """Deactivate an organization and all its members."""
        organization.is_active = False
        organization.save()
        OrganizationMember.objects.filter(organization=organization).update(is_active=False)
        return organization

    def add_member(self, organization, user, role_in_org):
        """Add a new member to an organization."""
        member, created = OrganizationMember.objects.get_or_create(
            organization=organization,
            user=user,
            defaults={'role_in_org': role_in_org, 'is_active': True, 'can_act': True}
        )
        if not created:
            member.role_in_org = role_in_org
            member.is_active = True
            member.can_act = True
            member.save()
        return member

    def remove_member(self, member):
        """Soft-delete a member from an organization."""
        member.is_active = False
        member.save()
        return member

    def create_organization_type(self, admin_user, name, description=None, is_active=True):
        """Create a new organization type."""
        return OrganizationType.objects.create(
            name=name,
            description=description,
            is_active=is_active
        )

    def update_organization_type(self, org_type, name=None, description=None, is_active=None):
        """Update an organization type."""
        if name is not None:
            org_type.name = name
        if description is not None:
            org_type.description = description
        if is_active is not None:
            org_type.is_active = is_active
        org_type.save()
        return org_type

    def deactivate_organization_type(self, org_type):
        """Deactivate an organization type if it's not in use."""
        if Organization.objects.filter(organization_type=org_type).exists():
            raise ValueError("Cannot deactivate organization type that is currently in use.")
        org_type.is_active = False
        org_type.save()
        return org_type
