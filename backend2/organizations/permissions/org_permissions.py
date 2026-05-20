from rest_framework import permissions

class IsOrganizationManager(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # Allow if user is a member with manager role
        return request.user.organization_memberships.filter(
            organization=obj,
            role_in_org='manager'
        ).exists()

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'
