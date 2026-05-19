from __future__ import annotations

from rest_framework import serializers

from ..models import Organization, OrganizationMember, OrganizationType


class OrganizationTypeSerializer(serializers.ModelSerializer):
    """Detailed category view including creator email."""

    class Meta:
        model = OrganizationType
        fields = ["id", "name", "description", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class OrganizationTypeCreateSerializer(serializers.Serializer):
    """Schema for category creation."""
    name = serializers.CharField(max_length=100)
    description = serializers.CharField(required=False, allow_blank=True, default="")


class OrganizationSerializer(serializers.ModelSerializer):
    """Organization metadata view (excludes encrypted private key)."""
    created_by_email = serializers.EmailField(source="created_by.email", read_only=True)
    organization_type_name = serializers.CharField(source="organization_type.name", read_only=True)

    class Meta:
        model = Organization
        fields = [
            "id", "name", "organization_type", "organization_type_name", "organization_did",
            "public_key", "is_active", "created_by", "created_by_email", "created_at", "updated_at"
        ]
        read_only_fields = ["id", "organization_did", "public_key", "created_at", "updated_at"]


class OrganizationCreateSerializer(serializers.Serializer):
    """Schema for provisioning a new organization."""
    name = serializers.CharField(max_length=255)
    organization_type_id = serializers.UUIDField()


class OrganizationMemberSerializer(serializers.ModelSerializer):
    """Membership record with user/org context."""
    user_email = serializers.EmailField(source="user.email", read_only=True)
    user_name = serializers.SerializerMethodField()
    organization_name = serializers.CharField(source="organization.name", read_only=True)

    def get_user_name(self, obj):
        if not obj.user:
            return ""
        user_full_name = getattr(obj.user, 'full_name', None)
        if not user_full_name:
            if hasattr(obj.user, 'get_full_name') and callable(obj.user.get_full_name):
                user_full_name = obj.user.get_full_name()
            else:
                first_name = getattr(obj.user, 'first_name', '')
                last_name = getattr(obj.user, 'last_name', '')
                user_full_name = f"{first_name} {last_name}".strip()
        return user_full_name or obj.user.email.split('@')[0]

    class Meta:
        model = OrganizationMember
        fields = ["id", "user", "user_email", "user_name", "organization", "organization_name", "role_in_org", "is_active", "joined_at"]
        read_only_fields = ["id", "joined_at"]


class OrganizationMemberCreateSerializer(serializers.Serializer):
    """Schema for adding a member to an organization."""
    user_id = serializers.UUIDField()
    role_in_org = serializers.ChoiceField(choices=OrganizationMember.RoleInOrg.choices)
