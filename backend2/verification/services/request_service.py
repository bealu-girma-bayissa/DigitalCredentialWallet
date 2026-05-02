from __future__ import annotations

import secrets
from datetime import datetime, timedelta
from django.db import transaction
from django.utils import timezone

from verification.models import VerificationRequest
from organizations.models import Organization
from credentials.models import CredentialType


class VerificationRequestService:
    """Handles creation and management of Verification Requests."""

    @transaction.atomic
    def create_request(
        self,
        verifier_org: Organization,
        credential_type: CredentialType,
        required_claims: list[str] | None = None,
        additional_requirements: dict | None = None,
        expires_in_days: int = 7,
    ) -> VerificationRequest:
        """
        Create a new Verification Request.
        """
        request_code = secrets.token_urlsafe(32)
        expires_at = timezone.now() + timedelta(days=expires_in_days)

        verification_request = VerificationRequest.objects.create(
            verifier_org=verifier_org,
            credential_type=credential_type,
            request_data={
                "required_claims": required_claims or [],
                "additional_requirements": additional_requirements or {},
            },
            request_code=request_code,
            expires_at=expires_at,
        )

        return verification_request

    def get_active_request(self, request_id: str) -> VerificationRequest | None:
        """Retrieve an active, non-expired verification request."""
        try:
            vr = VerificationRequest.objects.get(id=request_id)
            if vr.expires_at < timezone.now():
                return None
            return vr
        except VerificationRequest.DoesNotExist:
            return None
