from __future__ import annotations

from rest_framework import serializers
from verification.models import VerificationResult


class VerificationResultFullSerializer(serializers.ModelSerializer):
    """
    Detailed verification result for backend, audit, and administrative systems.
    Includes all checks, full verification logs, and all disclosed claims.
    """
    issuer_name = serializers.CharField(source="presentation.credentials.first.credential.organization.name", read_only=True)
    issuer_did = serializers.CharField(source="presentation.credentials.first.credential.organization.organization_did", read_only=True)
    credential_type = serializers.CharField(source="presentation.credentials.first.credential.credential_type.name", read_only=True)
    verifier_name = serializers.CharField(source="verifier_org.name", read_only=True)
    verifier_user_email = serializers.EmailField(source="verifier_user.email", read_only=True)
    checks_summary = serializers.SerializerMethodField()
    ui_status = serializers.SerializerMethodField()

    class Meta:
        model = VerificationResult
        fields = [
            "id",
            "status",
            "ui_status",
            "issuer_name",
            "issuer_did",
            "credential_type",
            "verified_claims",
            "verification_log",
            "checks_summary",
            "verifier_name",
            "verifier_user_email",
            "created_at",
        ]

    def get_ui_status(self, obj) -> str:
        return {"success": "verified", "failure": "failed"}.get(obj.status, obj.status)

    def get_checks_summary(self, obj) -> dict:
        log = obj.verification_log
        if not log or not isinstance(log, list) or not log:
            return {}
        first_cred_log = log[0] if isinstance(log[0], dict) else {}
        checks = first_cred_log.get("checks", [])
        return {
            c.get("name"): c.get("success")
            for c in checks
            if isinstance(c, dict) and c.get("name")
        }


class VerificationResultLimitedSerializer(serializers.ModelSerializer):
    """
    Privacy-preserving verification result for UIs and QR code scanners.
    Excludes sensitive claims and deep technical logs.
    """
    issuer_name = serializers.CharField(source="presentation.credentials.first.credential.organization.name", read_only=True)
    credential_type = serializers.CharField(source="presentation.credentials.first.credential.credential_type.name", read_only=True)
    minimal_claims = serializers.SerializerMethodField()
    checks_summary = serializers.SerializerMethodField()

    class Meta:
        model = VerificationResult
        fields = [
            "id",
            "status",
            "issuer_name",
            "credential_type",
            "minimal_claims",
            "checks_summary",
            "created_at",
        ]

    def get_minimal_claims(self, obj) -> dict:
        """Return verified claims (all non-sensitive data is already filtered by presentation)."""
        # The presentation already has disclosed_claims_snapshot which filters what was shared
        # So we just return the verified_claims as-is
        return obj.verified_claims or {}

    def get_checks_summary(self, obj) -> dict:
        """Provide a high-level summary of verification checks."""
        # We derive this from the structured verification log
        log = obj.verification_log
        if not log or not isinstance(log, list):
            return {}
            
        # Get checks from the first credential's log entry
        first_cred_log = log[0] if len(log) > 0 else {}
        checks = first_cred_log.get("checks", [])
        
        return {
            c["name"]: c["success"] for c in checks
        }


class VerificationCreateSerializer(serializers.Serializer):
    """Serializer for creating verifications."""

    presentation_id = serializers.UUIDField()
    verifier_org_id = serializers.UUIDField()
