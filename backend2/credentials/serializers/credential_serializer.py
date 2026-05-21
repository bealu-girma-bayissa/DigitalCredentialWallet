from __future__ import annotations
import json
from rest_framework import serializers
from ..models.credentials import Credential, Revocation
from common.credential_parser import extract_credential_payload, extract_credential_subject


class CredentialSerializer(serializers.ModelSerializer):
    """Credential detail/list serializer for internal API use."""
    claims = serializers.SerializerMethodField()
    organization_name = serializers.CharField(source='organization.name', read_only=True)
    issued_by_name = serializers.CharField(source='issued_by_user.get_full_name', read_only=True, default='')
    issued_by_email = serializers.CharField(source='issued_by_user.email', read_only=True, default='')

    class Meta:
        model = Credential
        fields = [
            "id",
            "credential_uuid",
            "holder_did",
            "issuer_did",
            "organization",
            "organization_name",
            "issued_by_user",
            "issued_by_name",
            "issued_by_email",
            "credential_type",
            "schema_version",
            "render_metadata",
            "claims",
            "credential_jwt",
            "status",
            "issued_at",
            "expires_at",
        ]
        read_only_fields = ["id", "credential_uuid", "schema_version", "credential_jwt", "issued_at"]

    def get_claims(self, obj: Credential) -> dict:
        """Return claims extracted from JWT or fallback to claim index rows."""
        claims = self._extract_claims_from_jwt(obj)
        if claims:
            return claims
        return {cv.claim_path: cv.value for cv in obj.claim_values.all()}

    def _extract_claims_from_jwt(self, obj: Credential) -> dict | None:
        try:
            payload = extract_credential_payload(obj.credential_jwt)
            subject = extract_credential_subject(payload)
            if not isinstance(subject, dict):
                return None
            claims = {k: v for k, v in subject.items() if k != "id"}

            holder_info = claims.get("holder_info") if isinstance(claims.get("holder_info"), dict) else {}
            credential_data = claims.get("credential_data") if isinstance(claims.get("credential_data"), dict) else {}
            national_id = claims.get("national_id") or holder_info.get("national_id") or credential_data.get("national_id")
            if national_id:
                claims["national_id"] = national_id

            return claims
        except (TypeError, json.JSONDecodeError):
            return None


class HolderCredentialDownloadSerializer(serializers.ModelSerializer):
    """Minimal holder-facing serializer for downloading credentials."""
    filename = serializers.SerializerMethodField()

    class Meta:
        model = Credential
        fields = [
            "id",
            "credential_uuid",
            "credential_jwt",
            "status",
            "issued_at",
            "expires_at",
            "filename",
        ]
        read_only_fields = fields

    def get_filename(self, obj: Credential) -> str:
        """Friendly filename for the JWT file."""
        return f"{obj.credential_type.name.replace(' ', '_')}_{obj.credential_uuid}.jwt"


class CredentialIssueSerializer(serializers.Serializer):
    """Input serializer for issuance endpoint."""
    holder_id = serializers.UUIDField(required=False, allow_null=True)
    holder_national_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    holder_did = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    organization_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    organization_name = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    organization_type = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    credential_type_id = serializers.UUIDField(required=False, allow_null=True)
    credential_type_name = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    specific_type = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    request_id = serializers.UUIDField(required=False, allow_null=True)
    credential_data = serializers.JSONField(required=False, default=dict)
    expires_at = serializers.DateTimeField(required=False, allow_null=True)

    def validate(self, attrs):
        org_id = (attrs.get("organization_id") or "").strip()
        if org_id.lower() in {"none", "null", "undefined"}:
            org_id = ""
        attrs["organization_id"] = org_id or None
        if attrs.get("request_id") and "credential_data" not in attrs:
            attrs["credential_data"] = {}

        has_holder_ref = bool(
            attrs.get("holder_id")
            or (attrs.get("holder_national_id") or "").strip()
            or (attrs.get("holder_did") or "").strip()
        )
        if not has_holder_ref and not attrs.get("request_id"):
            raise serializers.ValidationError(
                "Provide holder_id, holder_national_id, holder_did, or request_id."
            )

        return attrs


class CredentialRevocationSerializer(serializers.Serializer):
    """Input serializer for revocation endpoint."""
    reason = serializers.CharField()


class RevocationSerializer(serializers.ModelSerializer):
    """Revocation list/detail serializer."""

    class Meta:
        model = Revocation
        fields = [
            "id",
            "credential",
            "revoked_by",
            "reason",
            "revoked_at",
        ]
        read_only_fields = ["id", "revoked_at"]
