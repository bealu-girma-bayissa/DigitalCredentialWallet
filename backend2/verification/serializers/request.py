from __future__ import annotations

from rest_framework import serializers
from verification.models import VerificationRequest


class VerificationRequestSerializer(serializers.ModelSerializer):
    """
    Serializer for the VerificationRequest model.
    """

    verifier_org_name = serializers.CharField(source="verifier_org.name", read_only=True)
    credential_type_name = serializers.CharField(
        source="credential_type.name", read_only=True
    )
    required_claims = serializers.JSONField(source="request_data.required_claims", read_only=True)

    class Meta:
        model = VerificationRequest
        fields = [
            "id",
            "verifier_org",
            "verifier_org_name",
            "credential_type",
            "credential_type_name",
            "purpose",
            "request_data",
            "required_claims",
            "request_code",
            "is_fulfilled",
            "expires_at",
            "created_at",
        ]
        read_only_fields = ["id", "request_code", "created_at"]
