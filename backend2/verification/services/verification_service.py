"""
verification/services/verification_service.py  —  Layer 5: The Trust Verification Layer

Responsibility: Verify every credential inside a Presentation and record a pass/fail result.

The Four Checks (run per credential):
    1. Signature   — re-derive signature from payload and compare to stored proof.
    2. Revocation  — query the Revocation blacklist table directly (not status field).
    3. Expiration  — compare expires_at with timezone.now().
    4. Issuer Trust — check issuing organisation is_active flag.

Why check the Revocation table rather than Credential.status?
    The status field can be stale in a cached queryset.  The Revocation table
    is the canonical kill-switch, so we always hit it with a fresh SELECT.

Cryptography note:
    The MVP re-derives the same SHA-256 HMAC that was applied during issuance
    using common.crypto_utils.sign_data.  A production system would verify an
    Ed25519 signature without needing access to the private key.
"""
import json

from django.db import transaction
from django.utils import timezone

from verification.models import Presentation, VerificationResult
from .engine import VerificationEngine
from common.credential_parser import extract_credential_payload, extract_credential_subject


class VerificationService:
    """Verifies Presentations using the modular VerificationEngine."""

    def __init__(self, engine: VerificationEngine | None = None):
        self.engine = engine or VerificationEngine()

    @transaction.atomic
    def verify_presentation(
        self,
        verifier_user=None,
        verifier_org=None,
        presentation_id=None,
    ) -> VerificationResult:
        """
        Run the modular verification pipeline on every credential in the given Presentation.

        Returns:
            VerificationResult: The persisted verification result record.
        """
        presentation = self._fetch_presentation(presentation_id)

        # Accumulate a structured audit of every check performed.
        is_overall_valid = True
        verification_log = []
        verified_claims = {}

        presentation_creds = list(presentation.credentials.select_related(
            "credential",
            "credential__organization",
            "credential__credential_type",
        ).prefetch_related(
            "credential__claim_values",
        ).all())

        if not presentation_creds:
            is_overall_valid = False
            verification_log.append({
                "status": "error",
                "message": "Presentation contains no credentials."
            })

        for pc in presentation_creds:
            credential = pc.credential
            # Run all rules from the engine with verifier context
            rules_results = self.engine.verify(credential, context={
                "verifier_user": verifier_user,
                "verifier_org": verifier_org
            })
            
            # Record results per credential
            cred_log = {
                "credential_id": str(credential.id),
                "credential_type": credential.credential_type.name,
                "issuer": credential.organization.name,
                "checks": [r.to_dict() for r in rules_results]
            }
            verification_log.append(cred_log)

            # Check if any rule failed
            if any(not r.success for r in rules_results):
                is_overall_valid = False
            else:
                # Capture claims only from valid credentials
                allowed_claims = set(pc.disclosed_claims or [])
                always_allowed = {
                    "full_name", "fullname", "full_name",
                    "national_id", "nationalid", "nid", "fin", "verified_id", "verifiedid",
                    "organization_name", "issuer_id", "issuer_name", "issuername", "organizationname"
                }
                for claim_name, claim_value in self._extract_claim_map(credential).items():
                    normalized_name = str(claim_name).lower().replace("_", "").replace(" ", "")
                    if allowed_claims and claim_name not in allowed_claims and normalized_name not in always_allowed:
                        continue
                    verified_claims[claim_name] = claim_value

        # Determine overall success status
        result_status = (
            VerificationResult.VerificationStatus.SUCCESS 
            if is_overall_valid 
            else VerificationResult.VerificationStatus.FAILURE
        )

        # Create or update result record (presentation is OneToOne).
        # Re-scans should refresh the same result row instead of crashing.
        result, _created = VerificationResult.objects.update_or_create(
            presentation=presentation,
            defaults={
                "verification_request": presentation.verification_request,
                "verifier_user": verifier_user,
                "verifier_org": verifier_org,
                "status": result_status,
                "verified_claims": verified_claims,
                "verification_log": verification_log,
            },
        )

        # Log audit history
        if verifier_user:
            self._log_audit(
                user=verifier_user,
                action="credential_verified",
                entity_type="VerificationResult",
                entity_id=result.id,
                metadata={"status": result_status, "is_valid": is_overall_valid}
            )
        else:
            # Handle anonymous/unregistered verification logging if needed
            # For now, we just skip the audit log if there's no user, or log as None
            self._log_audit(
                user=None,
                action="anonymous_credential_verified",
                entity_type="VerificationResult",
                entity_id=result.id,
                metadata={"status": result_status, "is_valid": is_overall_valid}
            )

        self._record_verifier_history(
            verifier_user=verifier_user,
            presentation=presentation,
            presentation_creds=presentation_creds,
            verification_log=verification_log,
            result=result,
        )

        return result

    def _fetch_presentation(self, presentation_id) -> Presentation:
        """Fetch a Presentation by primary key."""
        try:
            return Presentation.objects.get(id=presentation_id)
        except Presentation.DoesNotExist:
            raise ValueError("Presentation does not exist.")

    def _extract_claim_map(self, credential) -> dict:
        """Return a flat claim map from JWT payload, with indexed claim fallback."""
        claims: dict = {}
        try:
            payload = extract_credential_payload(credential.credential_jwt)
            subject = extract_credential_subject(payload)
            if isinstance(subject, dict):
                claims.update({k: v for k, v in subject.items() if k != "id"})

                holder_info = subject.get("holder_info")
                if isinstance(holder_info, dict):
                    claims.update({k: v for k, v in holder_info.items() if k != "id"})

                credential_data = subject.get("credential_data")
                if isinstance(credential_data, dict):
                    claims.update({k: v for k, v in credential_data.items() if k != "id"})
        except (TypeError, json.JSONDecodeError):
            pass

        for cv in credential.claim_values.all():
            claims.setdefault(cv.claim_path, cv.value)

        return claims

    def _log_audit(self, user, action: str, entity_type: str, entity_id, metadata: dict | None = None) -> None:
        """Write an audit trail entry for every verification event."""
        # Skip audit logging if user is None (anonymous verification)
        if user is None:
            return
            
        from audit.services.logger import AuditService
        AuditService.log(
            user=user,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            metadata=metadata
        )

    def _record_verifier_history(self, verifier_user, presentation, presentation_creds, verification_log, result) -> None:
        """Persist legacy verifier history rows so results are visible in history screens."""
        if verifier_user is None:
            return

        try:
            verifier_profile = verifier_user.verifier_profile
        except Exception:
            return

        from verification.services.verifier_service import VerifierService

        verifier_service = VerifierService()
        checks_by_credential_id = {}
        for cred_log in verification_log or []:
            if isinstance(cred_log, dict) and cred_log.get("credential_id"):
                checks_by_credential_id[str(cred_log.get("credential_id"))] = cred_log.get("checks") or []

        for presentation_credential in presentation_creds:
            credential = presentation_credential.credential
            checks = checks_by_credential_id.get(str(credential.id), [])
            mapped_result = self._map_history_result(checks)
            verification_method = "qr" if presentation.is_holder_initiated else "url"
            verifier_service.record_verification(
                verifier=verifier_profile,
                credential=credential,
                result=mapped_result,
                verification_method=verification_method,
            )

    def _map_history_result(self, checks) -> str:
        """Map rule checks to legacy verifier history result vocabulary."""
        if not checks:
            return "invalid"

        if all(bool(check.get("success")) for check in checks if isinstance(check, dict)):
            return "valid"

        for check in checks:
            if not isinstance(check, dict):
                continue
            if check.get("success"):
                continue
            if check.get("name") == "revocation_check":
                return "revoked"
            if check.get("name") == "expiry_check":
                return "expired"
        return "invalid"
