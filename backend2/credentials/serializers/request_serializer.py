from __future__ import annotations

from rest_framework import serializers
from ..models.requests import CredentialRequest


class CredentialRequestSerializer(serializers.ModelSerializer):
    """Detail serializer for credential request workflow."""

    class Meta:
        model = CredentialRequest
        fields = [
            "id",
            "holder",
            "submission_method",
            "organization",
            "credential_type",
            "credential_option",
            "credential_schema",
            "identity_claims",
            "additional_claims",
            "status",
            "credential",
            "reviewed_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "submission_method", "status", "credential", "reviewed_by", "created_at", "updated_at"]


class CredentialRequestCreateSerializer(serializers.Serializer):
    """
    Input for creating a request.
    The system auto-fills identity data from the authenticated holder.
    """
    organization_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    credential_type_id = serializers.UUIDField(required=False, allow_null=True)
    credential_option_id = serializers.UUIDField(required=False, allow_null=True)

    # Alternate discovery/selection inputs for holder UX flows.
    organization_type = serializers.CharField(required=False, allow_blank=True)
    organization_name = serializers.CharField(required=False, allow_blank=True)
    credential_type = serializers.CharField(required=False, allow_blank=True)
    specific_type = serializers.CharField(required=False, allow_blank=True)
    
    # Only extra data requested beyond the standard identity fields
    additional_claims = serializers.JSONField(required=False, default=dict)
    
    submission_method = serializers.ChoiceField(
        choices=CredentialRequest.Method.choices, 
        default=CredentialRequest.Method.HOLDER
    )

    def validate(self, attrs):
        attrs["organization_id"] = (attrs.get("organization_id") or "").strip() or None
        if not attrs.get("organization_id") and not (
            attrs.get("organization_name") or attrs.get("organization_type")
        ):
            raise serializers.ValidationError(
                "Provide organization_id or organization_name/organization_type."
            )

        if not attrs.get("credential_type_id") and not attrs.get("credential_type"):
            raise serializers.ValidationError(
                "Provide credential_type_id or credential_type."
            )
        return attrs


class CredentialRequestStatusUpdateSerializer(serializers.Serializer):
    """Input serializer for approving/rejecting requests."""
    status = serializers.ChoiceField(choices=CredentialRequest.Status.choices)


class CredentialRequestRejectionSerializer(serializers.Serializer):
    """Input serializer for rejection reason."""
    reason = serializers.CharField(required=False, allow_blank=True, default="No reason provided")


class CredentialRequestApprovalResponseSerializer(CredentialRequestSerializer):
    """Backward-compatible serializer alias for approved response."""
    class Meta(CredentialRequestSerializer.Meta):
        read_only_fields = CredentialRequestSerializer.Meta.fields


class CredentialRequestRejectionResponseSerializer(serializers.Serializer):
    """API response serializer for reject endpoint."""
    message = serializers.CharField(read_only=True)
    reason = serializers.CharField(read_only=True)
    request = CredentialRequestSerializer(read_only=True)
