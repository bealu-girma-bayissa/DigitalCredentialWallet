from __future__ import annotations
import json

from rest_framework import serializers
from credentials.models.credentials import Credential
from credentials.models.types import CredentialClaim, CredentialSchema
from common.credential_parser import extract_credential_payload, extract_credential_subject


class FriendlyCredentialDisplaySerializer(serializers.Serializer):
    """Converts a Credential into a clean, holder-friendly response."""

    credential_id = serializers.UUIDField(source="id", read_only=True)
    title = serializers.SerializerMethodField()
    issuer = serializers.CharField(source="organization.name", read_only=True)
    display_fields = serializers.SerializerMethodField()
    visual = serializers.SerializerMethodField()
    issued_at = serializers.DateTimeField(read_only=True)
    expires_at = serializers.DateTimeField(read_only=True)

    def get_title(self, obj: Credential) -> str:
        """Return display title from metadata or fallback to credential type name."""
        return obj.render_metadata.get("title") or obj.credential_type.name

    def get_visual(self, obj: Credential) -> dict:
        """Return visual hints for frontend rendering."""
        return {
            "background_color": obj.render_metadata.get("background_color", "#1F2937"),
            "logo_url": obj.render_metadata.get("logo_url"),
            "icon": obj.render_metadata.get("icon"),
        }

    def get_display_fields(self, obj: Credential) -> list[dict]:
        """Return labeled claim rows; never return raw JWT."""
        claims = self._extract_claims(obj)
        labels = self._load_claim_labels(obj)
        rows: list[dict] = []

        for key, value in claims.items():
            if key == "id":
                continue
            label, value_type = labels.get(key, (key, "text"))
            rows.append({"label": label, "value": value, "type": value_type})
        return rows

    def _extract_claims(self, obj: Credential) -> dict:
        """Read claims from JWT payload or indexed claim values fallback."""
        try:
            payload = extract_credential_payload(obj.credential_jwt)
            subject = extract_credential_subject(payload)
            if isinstance(subject, dict):
                claims = dict(subject)
                holder_info = claims.get("holder_info") if isinstance(claims.get("holder_info"), dict) else {}
                credential_data = claims.get("credential_data") if isinstance(claims.get("credential_data"), dict) else {}
                national_id = claims.get("national_id") or holder_info.get("national_id") or credential_data.get("national_id")
                if national_id:
                    claims["national_id"] = national_id
                return claims
        except (TypeError, json.JSONDecodeError):
            pass
        return {row.claim_path: row.value for row in obj.claim_values.all()}

    def _load_claim_labels(self, obj: Credential) -> dict[str, tuple[str, str]]:
        """Load field labels and types from schema claims."""
        schema = CredentialSchema.objects.filter(
            credential_type=obj.credential_type,
            version=obj.schema_version,
        ).first()
        if schema is None:
            return {}
        claims = CredentialClaim.objects.filter(schema=schema)
        return {claim.field_name: (claim.label or claim.field_name, claim.type) for claim in claims}


class CredentialOfferSerializer(serializers.Serializer):
    """Simple serializer for credential offer APIs."""
    id = serializers.UUIDField(read_only=True)
    credential_type_id = serializers.UUIDField()
    issuer_organization_id = serializers.UUIDField()
    offer_code = serializers.CharField(read_only=True)
    pre_authorized_claims = serializers.JSONField(default=dict)
    expires_in_days = serializers.IntegerField(default=7, write_only=True)
    expires_at = serializers.DateTimeField(read_only=True)
    is_used = serializers.BooleanField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)
