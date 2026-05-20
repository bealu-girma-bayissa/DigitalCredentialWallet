"""Credential API permissions."""

from rest_framework import permissions


class IsIssuerOrOrgStaff(permissions.BasePermission):
    """Issuer role or active issuer org membership (issuer_staff / manager)."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, 'role', None) == 'issuer':
            return True
        from organizations.models import OrganizationMember

        return OrganizationMember.objects.filter(
            user=user,
            is_active=True,
            role_in_org__in=['issuer_staff', 'manager'],
        ).exists()
