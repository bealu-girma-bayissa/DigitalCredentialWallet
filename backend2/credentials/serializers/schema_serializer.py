from __future__ import annotations

from rest_framework import serializers
from ..models.types import CredentialType, CredentialSchema, CredentialClaim, CredentialOption


class CredentialOptionSerializer(serializers.ModelSerializer):
    """API serializer for credential type options/variants."""

    class Meta:
        model = CredentialOption
        fields = ["id", "name", "code", "display_order", "is_active"]


class CredentialOptionCreateSerializer(serializers.Serializer):
    """Input serializer for issuer-created credential options."""
    organization_id = serializers.CharField()
    credential_type_id = serializers.UUIDField()
    name = serializers.CharField(max_length=255)
    code = serializers.CharField(max_length=100)
    display_order = serializers.IntegerField(required=False, default=0)


class CredentialTypeSerializer(serializers.ModelSerializer):
    """API serializer for credential type list/detail."""
    format_display = serializers.CharField(source="get_format_display", read_only=True)
    options = CredentialOptionSerializer(many=True, read_only=True)

    class Meta:
        model = CredentialType
        fields = [
            "id",
            "name",
            "source",
            "version",
            "description",
            "allowed_organization_type",
            "is_active",
            "format",
            "format_display",
            "render_metadata",
            "proof_config",
            "revocation_config",
            "created_by",
            "issuing_organization",
            "options",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "source", "created_by", "issuing_organization", "created_at", "updated_at"]


class CredentialTypeCreateSerializer(serializers.Serializer):
    """Input serializer for creating new credential types."""
    name = serializers.CharField(max_length=255)
    organization_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    source = serializers.ChoiceField(
        choices=CredentialType.Source.choices, 
        required=False,
    )
    description = serializers.CharField(required=False, allow_blank=True)
    allowed_organization_type = serializers.CharField(required=False, allow_blank=True)
    format = serializers.ChoiceField(choices=CredentialType.Format.choices, required=False)
    render_metadata = serializers.JSONField(required=False)
    schema_json = serializers.JSONField(help_text="Versioned JSON schema")

    def validate_organization_id(self, value):
        return (value or "").strip() or None


class CredentialTypeUpdateSerializer(serializers.Serializer):
    """Input serializer for updating credential type metadata or adding new template/option versions."""
    name = serializers.CharField(max_length=255, required=False)
    source = serializers.ChoiceField(choices=CredentialType.Source.choices, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    allowed_organization_type = serializers.CharField(required=False, allow_blank=True)
    format = serializers.ChoiceField(choices=CredentialType.Format.choices, required=False)
    render_metadata = serializers.JSONField(required=False)
    proof_config = serializers.JSONField(required=False)
    revocation_config = serializers.JSONField(required=False)
    
    # Template logic: Provide schema_json to add a new global version,
    # or schema_json + credential_option_id to add a version for a specific variant.
    schema_json = serializers.JSONField(required=False, help_text="New schema version JSON")
    credential_option_id = serializers.UUIDField(required=False, allow_null=True)


class CredentialSchemaSerializer(serializers.ModelSerializer):
    """API serializer for credential schema versions."""

    class Meta:
        model = CredentialSchema
        fields = [
            "id",
            "credential_type",
            "credential_option",
            "schema_json",
            "version",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "is_active", "created_at"]


class CredentialClaimSerializer(serializers.ModelSerializer):
    """API serializer for schema claim definitions."""

    class Meta:
        model = CredentialClaim
        fields = [
            "id",
            "schema",
            "field_name",
            "label",
            "type",
            "is_required",
            "display_order",
            "render_hint",
            "description",
        ]
