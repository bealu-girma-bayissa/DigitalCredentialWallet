from __future__ import annotations

from django.db import transaction
from ..models.requests import CredentialRequest
from ..models.types import CredentialSchema, CredentialOption, CredentialType


class RequestService:
    """Handles credential request lifecycle: creation, approval, and rejection."""

    @transaction.atomic
    def create_credential_request(
        self,
        holder,
        organization,
        credential_type,
        credential_option: CredentialOption = None,
        additional_claims: dict = None,
        submission_method: str = CredentialRequest.Method.HOLDER,
    ) -> CredentialRequest:
        """
        Creates a request by deriving identity from the authenticated holder.
        Automatically fetches profile data (given_name, family_name, national_id, etc.)
        """
        from identity.models import HolderIdentity
        from organizations.models import OrganizationMember

        # 1. Fetch Verified Identity using the holder's session user
        identity_profile = HolderIdentity.objects.filter(user=holder).first()
        if not identity_profile:
            raise ValueError("Identity verification required: No profile found for this holder.")

        if not holder.national_id_verified:
            raise ValueError("Identity verification required before requesting credentials.")

        if not organization.is_active:
            raise ValueError("Selected organization is inactive.")

        is_member = OrganizationMember.objects.filter(
            organization=organization,
            is_active=True,
        ).exists()
        if not is_member:
            raise ValueError("Selected organization has no active issuer membership.")

        if credential_type.allowed_organization_type and credential_type.allowed_organization_type.strip():
            current_org_type = organization.organization_type.name
            if current_org_type != credential_type.allowed_organization_type.strip():
                raise ValueError(
                    f"Organization type '{current_org_type}' is not allowed for this credential type."
                )

        if credential_option and credential_option.credential_type_id != credential_type.id:
            raise ValueError("Selected credential option does not belong to the selected credential type.")

        # 2. Extract verified Identity Claims
        identity_claims = {
            "given_name": identity_profile.full_name.split(" ")[0] if identity_profile.full_name else "",
            "family_name": " ".join(identity_profile.full_name.split(" ")[1:]) if " " in identity_profile.full_name else "",
            "date_of_birth": identity_profile.dob.isoformat() if identity_profile.dob else None,
            "gender": identity_profile.gender,
            "national_id": identity_profile.fayda_sub.replace("NID_", ""),
            "address": identity_profile.address,
        }

        # 3. Resolve the active Schema/Template
        from .schema_service import SchemaService
        credential_schema = SchemaService().get_active_schema(
            credential_type_id=credential_type.id,
            credential_option_id=credential_option.id if credential_option else None
        )
        if credential_schema is None:
            raise ValueError("No active schema found for the selected credential type/option.")

        # 4. Create the Request with verified + additional claims
        request = CredentialRequest.objects.create(
            holder=holder,
            organization=organization,
            credential_type=credential_type,
            credential_option=credential_option,
            credential_schema=credential_schema,
            identity_claims=identity_claims,
            additional_claims=additional_claims or {},
            status=CredentialRequest.Status.PENDING,
            submission_method=submission_method,
        )

        self._log_audit(holder, "credential_requested", "CredentialRequest", request.id)
        return request

    @transaction.atomic
    def approve_request(self, reviewer, request_id) -> CredentialRequest:
        """Approve a pending credential request and issue the credential automatically."""
        request = CredentialRequest.objects.select_related(
            "holder", "organization", "credential_type", "credential_option"
        ).filter(id=request_id).first()
        if request is None:
            raise ValueError("Credential request does not exist.")

        if request.status != CredentialRequest.Status.PENDING:
            raise ValueError("Only pending requests can be approved.")

        # Mark as approved BEFORE issuance (issuance service checks this status)
        request.status = CredentialRequest.Status.APPROVED
        request.reviewed_by = reviewer
        request.save(update_fields=["status", "reviewed_by", "updated_at"])

        try:
            # Auto-issue the credential
            from credentials.services.issuer_service import IssuanceService
            service = IssuanceService()
            credential = service.issue_credential(
                issuer=reviewer,
                holder=request.holder,
                organization=request.organization,
                credential_type=request.credential_type,
                credential_data=request.additional_claims,
                credential_option=request.credential_option,
                request_id=request.id,
            )
        except Exception as e:
            # If issuance fails, revert request status back to pending
            request.status = CredentialRequest.Status.PENDING
            request.reviewed_by = None
            request.save(update_fields=["status", "reviewed_by", "updated_at"])
            raise ValueError(f"Failed to issue credential: {str(e)}")

        # Refresh request to include the linked credential 
        request.refresh_from_db()
        self._log_audit(reviewer, "credential_request_approved", "CredentialRequest", request.id)
        return request

    @transaction.atomic
    def reject_request(self, reviewer, request_id, reason: str = "") -> CredentialRequest:
        """Reject a pending credential request."""
        request = CredentialRequest.objects.filter(id=request_id).first()
        if request is None:
            raise ValueError("Credential request does not exist.")

        if request.status != CredentialRequest.Status.PENDING:
            raise ValueError("Only pending requests can be rejected.")

        request.status = CredentialRequest.Status.REJECTED
        request.reviewed_by = reviewer
        request.save(update_fields=["status", "reviewed_by", "updated_at"])

        self._log_audit(reviewer, "credential_request_rejected", "CredentialRequest", request.id)
        return request

    def update_request_status(self, reviewer, request_id, new_status: str) -> CredentialRequest:
        """Backwards-compatible status update helper."""
        if new_status == CredentialRequest.Status.APPROVED:
            return self.approve_request(reviewer=reviewer, request_id=request_id)
        if new_status == CredentialRequest.Status.REJECTED:
            return self.reject_request(reviewer=reviewer, request_id=request_id)
        raise ValueError("Unsupported status update.")

    def _log_audit(self, user, action: str, entity_type: str, entity_id) -> None:
        from audit.services import AuditService
        AuditService.log(user=user, action=action, entity_type=entity_type, entity_id=entity_id)
