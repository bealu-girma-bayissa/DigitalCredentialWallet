from __future__ import annotations

import json
from abc import ABC, abstractmethod
from typing import TYPE_CHECKING, Any

from django.utils import timezone
from credentials.models import Revocation

if TYPE_CHECKING:
    from credentials.models import Credential
    from organizations.models import Organization


class VerificationStepResult:
    """Represents the outcome of a single verification rule."""
    def __init__(self, name: str, success: bool, message: str = "", details: dict | None = None):
        self.name = name
        self.success = success
        self.message = message
        self.details = details or {}

    def to_dict(self) -> dict:
        return {
            "name": self.name,
            "success": self.success,
            "message": self.message,
            "details": self.details,
        }


class BaseVerificationRule(ABC):
    """Abstract base class for all verification steps."""
    
    @property
    @abstractmethod
    def name(self) -> str:
        pass

    @abstractmethod
    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        pass


class DIDValidationRule(BaseVerificationRule):
    """Verifies that the issuer DID in the VC matches the Organization."""
    name = "did_validation"

    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        try:
            vc_data = json.loads(credential.credential_jwt)
            # Handle both nested structure {"payload": {...}, "signature": "..."} 
            # and flat structure
            payload = vc_data.get("payload", vc_data)
            issuer_did = payload.get("issuer", "")
            org_did = credential.organization.organization_did
            
            if not issuer_did:
                return VerificationStepResult(
                    self.name, 
                    False, 
                    "No issuer DID found in credential."
                )
            
            if issuer_did == org_did:
                return VerificationStepResult(
                    self.name, 
                    True, 
                    "Issuer DID matches organization record."
                )
            else:
                return VerificationStepResult(
                    self.name, 
                    False, 
                    f"DID mismatch: VC says '{issuer_did}', Org is '{org_did}'"
                )
        except Exception as e:
            return VerificationStepResult(
                self.name, 
                False, 
                f"DID validation error: {str(e)}"
            )


class SignatureVerificationRule(BaseVerificationRule):
    """Verifies the cryptographic proof in the JWT."""
    name = "signature_verification"

    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        try:
            vc_data = json.loads(credential.credential_jwt)
            
            # Extract signature and payload from the nested structure
            stored_signature = vc_data.get("signature", "")
            payload = vc_data.get("payload", {})

            if not stored_signature:
                return VerificationStepResult(
                    self.name, 
                    False, 
                    "No signature found in credential."
                )
            
            if not payload:
                return VerificationStepResult(
                    self.name, 
                    False, 
                    "No payload found in credential."
                )

            # Re-derive using the organization's private key
            from common.crypto_utils import decrypt_private_key, sign_data
            
            try:
                private_key = decrypt_private_key(credential.organization.private_key_encrypted)
            except Exception as e:
                return VerificationStepResult(
                    self.name, 
                    False, 
                    f"Failed to decrypt organization private key: {str(e)}"
                )
            
            # Re-sign the payload to verify
            expected_signature = sign_data(payload, private_key)

            if stored_signature == expected_signature:
                return VerificationStepResult(
                    self.name, 
                    True, 
                    "Cryptographic signature is valid."
                )
            else:
                return VerificationStepResult(
                    self.name, 
                    False, 
                    "Signature verification failed — credential may have been tampered with."
                )
        except Exception as e:
            return VerificationStepResult(
                self.name, 
                False, 
                f"Signature error: {str(e)}"
            )


class ExpiryCheckRule(BaseVerificationRule):
    """Validates that the credential is not expired."""
    name = "expiry_check"

    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        if credential.expires_at is None:
            return VerificationStepResult(self.name, True, "Credential has no expiry date.")
        
        if credential.expires_at >= timezone.now():
            return VerificationStepResult(self.name, True, f"Credential is valid until {credential.expires_at}.")
        else:
            return VerificationStepResult(self.name, False, f"Credential expired on {credential.expires_at}.")


class RevocationCheckRule(BaseVerificationRule):
    """Checks the canonical revocation registry and status lists."""
    name = "revocation_check"

    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        # Check old revocation model
        is_revoked = Revocation.objects.filter(credential=credential).exists()
        if is_revoked:
            return VerificationStepResult(self.name, False, "Credential has been explicitly revoked.")
        
        # Check status list revocation
        try:
            from credentials.services.status_list_service import StatusListService
            if StatusListService.is_revoked(credential):
                return VerificationStepResult(self.name, False, "Credential is revoked in status list.")
        except Exception:
            pass  # Status list not available, continue
        
        return VerificationStepResult(self.name, True, "Credential is not revoked.")


class IssuerStatusRule(BaseVerificationRule):
    """Verifies the issuing organization is active and approved."""
    name = "issuer_status"

    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        org = credential.organization
        
        # 1. Base Active Check
        if not org.is_active:
            return VerificationStepResult(self.name, False, f"Issuer '{org.name}' has been deactivated.")
        
        # 2. Check issuer accreditation status
        try:
            from trust_registry.models import IssuerAccreditation
            accreditation = IssuerAccreditation.objects.filter(
                organization=org,
                status=IssuerAccreditation.Status.APPROVED
            ).first()
            
            if not accreditation:
                return VerificationStepResult(
                    self.name,
                    False,
                    f"Issuer '{org.name}' is not approved for issuance.",
                )
            
            # Check if accreditation is still valid
            from django.utils import timezone
            if accreditation.valid_until < timezone.now():
                return VerificationStepResult(
                    self.name,
                    False,
                    f"Issuer '{org.name}' accreditation has expired.",
                )
        except Exception:
            # Trust registry not available, skip this check
            pass

        # 3. Organization Type Authorization
        # Some deployments store this as a model relation, others as a string code/name.
        allowed_type = getattr(credential.credential_type, "allowed_organization_type", None)
        if allowed_type:
            org_type = org.organization_type
            org_type_id = str(getattr(org_type, "id", org_type))
            org_type_name = str(getattr(org_type, "name", org_type))

            if hasattr(allowed_type, "id"):
                allowed_type_id = str(allowed_type.id)
                allowed_type_name = str(getattr(allowed_type, "name", allowed_type))
                type_match = org_type_id == allowed_type_id
            else:
                allowed_raw = str(allowed_type)
                allowed_type_name = allowed_raw
                type_match = (
                    org_type_name.lower() == allowed_raw.lower()
                    or org_type_id == allowed_raw
                )

            if not type_match:
                return VerificationStepResult(
                    self.name,
                    False,
                    f"Issuer '{org.name}' (Type: {org_type_name}) is not authorized to issue '{credential.credential_type.name}' (Authorized Type: {allowed_type_name}).",
                )

        return VerificationStepResult(self.name, True, f"Issuer '{org.name}' is active, approved, and authorized.")


class VerifierAuthorizationRule(BaseVerificationRule):
    """Verifies that the verifier (if provided) is active and authorized."""
    name = "verifier_authorization"

    def evaluate(self, credential: Credential, context: dict[str, Any]) -> VerificationStepResult:
        from organizations.models import OrganizationMember
        
        user = context.get("verifier_user")
        org = context.get("verifier_org")
        
        # If no verifier context is provided, it's a public/anonymous verification
        if not user and not org:
            return VerificationStepResult(self.name, True, "Automated public verification (no specific verifier context).")

        # 1. Verify Organization if provided
        if org:
            pass  # No organization status checks required for verifiers

        # 2. Verify User if provided
        if user:
            # Check system role in current identity schema
            if getattr(user, "role", None) != "verifier":
                return VerificationStepResult(
                    self.name,
                    False,
                    f"User '{user.email}' does not have verifier role.",
                )
            
            # Check organization membership if org is provided
            if org:
                membership = OrganizationMember.objects.filter(user=user, organization=org, is_active=True).first()
                if not membership:
                    return VerificationStepResult(self.name, False, f"User '{user.email}' is not an active member of verifier organization '{org.name}'.")
                
                allowed_org_roles = [OrganizationMember.RoleInOrg.VERIFIER_STAFF, OrganizationMember.RoleInOrg.MANAGER]
                if membership.role_in_org not in allowed_org_roles:
                    return VerificationStepResult(
                        self.name, 
                        False, 
                        f"User '{user.email}' has insufficient organization permissions (Role: {membership.role_in_org})."
                    )

        return VerificationStepResult(self.name, True, "Verifier is active and authorized.")


class VerificationEngine:
    """Orchestrates the multi-step verification pipeline."""
    
    def __init__(self, rules: list[BaseVerificationRule] | None = None):
        self.rules = rules or [
            DIDValidationRule(),
            SignatureVerificationRule(),
            ExpiryCheckRule(),
            RevocationCheckRule(),
            IssuerStatusRule(),
            VerifierAuthorizationRule(),
        ]

    def verify(self, credential: Credential, context: dict[str, Any] | None = None) -> list[VerificationStepResult]:
        """Run all registered rules against a single credential."""
        if context is None:
            context = {}
            
        results = []
        for rule in self.rules:
            result = rule.evaluate(credential, context)
            results.append(result)
            
        return results
