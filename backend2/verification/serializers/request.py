from __future__ import annotations

from rest_framework import serializers
from verification.models import VerificationRequest


class VerificationRequestSerializer(serializers.ModelSerializer):
    """
    Serializer for the VerificationRequest model.
    """

    verifier_org_name = serializers.CharField(source="verifier_org.name", read_only=True)
    credential_blueprint_name = serializers.CharField(
        source="credential_blueprint.name", read_only=True
    )
    # Compatibility with older frontend/views expectations
    credential_type = serializers.SerializerMethodField()
    required_claims = serializers.JSONField(source="requested_claims", read_only=True)

    class Meta:
        model = VerificationRequest
        fields = [
            "id",
            "verifier_org",
            "verifier_org_name",
            "credential_blueprint",
            "credential_blueprint_name",
            "credential_type",
            "purpose",
            "requested_claims",
            "required_claims",
            "nonce",
            "status",
            "expires_at",
            "created_at",
        ]
        read_only_fields = ["id", "status", "created_at"]

    def get_credential_type(self, obj):
        if obj.credential_blueprint:
            return {
                "id": str(obj.credential_blueprint.id),
                "name": obj.credential_blueprint.name,
            }
        return None
