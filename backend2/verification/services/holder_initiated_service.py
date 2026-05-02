from __future__ import annotations

from django.db import transaction
from django.utils import timezone
from verification.models import Presentation, PresentationCredential, VerificationResult
from verification.models.log_entry import VerificationLogEntry
from verification.services.presentation_service import PresentationService
from organizations.models import Organization


class HolderInitiatedService:
    """
    Handles flow where Holder generates a Presentation (QR/Link) 
    and a Verifier later scans it to perform verification.
    """

    def __init__(self):
        self.presentation_service = PresentationService()

    @transaction.atomic
    def create_holder_vp(
        self, 
        holder, 
        credential_ids: list, 
        callback_url: str | None = None,
        disclosed_claims: list | None = None,
        expires_in_minutes: int = 60
    ) -> Presentation:
        """
        Step 1: Holder generates a presentation without a specific verifier.
        """
        # Using existing presentation service logic but with verifier_org=None
        presentation = self.presentation_service.create_presentation(
            holder=holder,
            credential_ids=credential_ids,
            verifier_org=None,
            verification_request=None,
            disclosed_claims=disclosed_claims
        )
        
        presentation.is_holder_initiated = True
        presentation.callback_url = callback_url
        if expires_in_minutes:
            presentation.expires_at = timezone.now() + timezone.timedelta(minutes=expires_in_minutes)
        presentation.save()
        
        return presentation

    @transaction.atomic
    def verify_by_scan(
        self, 
        verifier_user, 
        verifier_org: Organization, 
        presentation: Presentation
    ) -> VerificationResult:
        """
        Step 2: Verifier scans the Holder's QR/Link and performs verification.
        """
        from verification.models import VerificationResult
        from verification.services.verification_service import VerificationService

        # If already verified by the SAME verifier org, return to allow viewing historical data
        if presentation.verifier_org_id == verifier_org.id:
            existing_result = VerificationResult.objects.filter(presentation=presentation).first()
            if existing_result:
                return existing_result

        # If already verified by a DIFFERENT verifier org, block it
        if presentation.verifier_org_id and presentation.verifier_org_id != verifier_org.id:
            raise ValueError("This presentation has already been verified by another organization.")

        # Check for expiration ONLY if it's a new, unused presentation
        if presentation.expires_at and presentation.expires_at < timezone.now():
            raise ValueError("The presentation link has expired.")
        
        # Link the presentation to the verifier who scanned it
        presentation.verifier_org = verifier_org
        presentation.save()

        # Perform the actual cryptographic verification
        verification_service = VerificationService()
        result = verification_service.verify_presentation(
            presentation_id=presentation.id,
            verifier_user=verifier_user,
            verifier_org=verifier_org
        )

        # Log the event for Holder's history
        self._log_verification_event(presentation, verifier_org, result)
        
        return result

    def _log_verification_event(self, presentation, verifier_org, result):
        """
        Records the audit trail that will be shown in the Holder's history.
        """
        # Re-scan refreshes should replace old check rows for this result.
        VerificationLogEntry.objects.filter(verification_result=result).delete()

        name_map = {
            "signature_verification": VerificationLogEntry.CheckName.SIGNATURE,
            "revocation_check": VerificationLogEntry.CheckName.REVOCATION,
            "expiry_check": VerificationLogEntry.CheckName.EXPIRY,
            "issuer_status": VerificationLogEntry.CheckName.ISSUER_TRUST,
            "did_validation": VerificationLogEntry.CheckName.DID_VALIDATION,
        }

        # Persist structured log rows per check step when available.
        for cred_log in (result.verification_log or []):
            checks = cred_log.get("checks", []) if isinstance(cred_log, dict) else []
            for check in checks:
                check_name = name_map.get(
                    check.get("name"), VerificationLogEntry.CheckName.DID_VALIDATION
                )
                VerificationLogEntry.objects.create(
                    verification_result=result,
                    credential_id=cred_log.get("credential_id") or presentation.id,
                    credential_type=cred_log.get("credential_type", ""),
                    issuer_name=cred_log.get("issuer", ""),
                    check_name=check_name,
                    passed=bool(check.get("success", False)),
                    message=check.get("message", ""),
                    details=check.get("details") or {
                        "holder_did": presentation.holder_did,
                        "verifier_org_name": verifier_org.name,
                        "verifier_org_id": str(verifier_org.id),
                        "presentation_id": str(presentation.id),
                        "status": result.status,
                    },
                    checked_at=timezone.now(),
                )
