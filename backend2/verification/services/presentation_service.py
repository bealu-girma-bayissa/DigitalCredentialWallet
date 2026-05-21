"""
verification/services/presentation_service.py  —  Layer 4: The Presentation Layer

Responsibility: Record the holder's consent to share credentials.

What this service does:
    1. Resolves the holder's DID from their active wallet.
    2. Verifies the holder owns each requested credential via DID match.
    3. Verifies each credential is currently ACTIVE (not revoked/expired).
    4. Builds a W3C Verifiable Presentation JSON envelope.
    5. Optionally attaches a selective-disclosure filter (non-cryptographic MVP).
    6. Atomically writes the Presentation + PresentationCredential link rows.

Selective disclosure (current implementation):
    The original credential JWT is preserved intact.  The `disclosed_claims`
    field on PresentationCredential records which claim *names* the holder
    consented to share.  The verifier receives the full JWT but knows which
    fields are allowed to be inspected.  A future upgrade with BBS+ signatures
    will make this cryptographically enforceable.
"""
import json
import uuid as _uuid

from django.db import transaction
from django.utils import timezone

from verification.models import (
    Presentation,
    PresentationCredential,
    VerificationResult,
    VerificationRequest,
)
from common.credential_parser import extract_credential_payload, extract_credential_subject

from credentials.models import Credential


class PresentationService:
    """Handles the creation of Verifiable Presentations."""

    @transaction.atomic
    def create_presentation(
        self,
        holder,
        credential_ids: list,
        verifier_org,
        verification_request=None,
        disclosed_claims: list | None = None,
    ) -> Presentation:
        """
        Build and persist a Verifiable Presentation.

        Args:
            holder (User): The holder sharing their credentials.
            credential_ids (list[UUID]): IDs of credentials to include.
            verifier_org (Organization | None): Target verifying organisation.
            verification_request (VerificationRequest | None): Linked request.
            disclosed_claims (list[str] | None): Claim names to flag as shared.

        Returns:
            Presentation: The persisted presentation record.

        Raises:
            ValueError: If no credentials are provided, or the holder has no wallet/DID.
            PermissionError: If any credential doesn't belong to the holder,
                             or is not in ACTIVE status.
        """
        if not credential_ids:
            raise ValueError("At least one credential_id is required.")

        holder_did = self._resolve_holder_did(holder)
        primary_wallet = self._get_primary_wallet(holder)
        credentials = self._load_and_validate_credentials(credential_ids, holder)

        presentation_jwt = self._build_vp_jwt(
            holder_did=holder_did,
            verifier_org=verifier_org,
            credentials=credentials,
            disclosed_claims=disclosed_claims,
        )

        presentation = Presentation.objects.create(
            wallet=primary_wallet,
            holder_did=holder_did,
            verifier_org=verifier_org,
            presentation_jwt=presentation_jwt,
            verification_request=verification_request,
            purpose=verification_request.purpose if verification_request else '',
            disclosed_claims_snapshot=list(disclosed_claims) if disclosed_claims else [],
        )

        # Link each included credential to the presentation.
        for credential in credentials:
            PresentationCredential.objects.create(
                presentation=presentation,
                credential=credential,
                disclosed_claims=disclosed_claims or [],
            )

        self._log_audit(
            user=holder,
            action="presentation_created",
            entity_type="Presentation",
            entity_id=presentation.id,
        )
        return presentation

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    def _get_primary_wallet(self, holder):
        """
        Return the holder's first active Wallet.

        Raises:
            ValueError: If no active wallet is found.
        """
        from identity.models import Wallet

        wallet = Wallet.objects.filter(user=holder, is_active=True).first()
        if wallet is None:
            raise ValueError("Holder has no active wallet.")
        return wallet

    def _resolve_holder_did(self, holder) -> str:
        """
        Resolve the holder's primary DID string.

        Why separate from _get_primary_wallet?
            DID resolution may one day call an external registry.
            Isolating it makes that future change local to this method.

        In recovery scenarios, the credential being shared may be linked to
        a DID in a different (previous) wallet. This method resolves the 
        DID for the CURRENT active wallet to sign the presentation.
        """
        wallet = self._get_primary_wallet(holder)
        did_obj = wallet.dids.filter(is_primary=True).first() or wallet.dids.first()
        if did_obj is None:
            raise ValueError("Current active wallet has no DID.")
        return did_obj.did

    def _load_and_validate_credentials(self, credential_ids: list, holder_user) -> list:
        """
        Fetch credentials and assert holder ownership + active status.

        Args:
            credential_ids (list[UUID]): IDs to load.
            holder_user (User): The authenticated user.

        Returns:
            list[Credential]: Validated credential objects.

        Raises:
            ValueError: If any credential does not exist.
            PermissionError: If any credential belongs to a different user
                             or is not ACTIVE.
        """
        from identity.models import DID
        
        # Get ALL DIDs ever owned by this user to validate ownership
        authorized_dids = list(DID.objects.filter(
            wallet__user=holder_user
        ).values_list("did", flat=True))

        credentials = []
        for cred_id in credential_ids:
            try:
                credential = Credential.objects.get(id=cred_id)
            except Credential.DoesNotExist:
                raise ValueError(f"Credential {cred_id} does not exist.")

            if credential.holder_did not in authorized_dids:
                raise PermissionError(
                    f"Credential {cred_id} does not belong to the authenticated holder."
                )

            if credential.status != Credential.Status.ACTIVE:
                raise PermissionError(
                    f"Credential {cred_id} is '{credential.status}' and cannot be presented."
                )

            credentials.append(credential)
        return credentials

    def _build_vp_jwt(
        self,
        holder_did: str,
        verifier_org,
        credentials: list,
        disclosed_claims: list | None,
    ) -> str:
        """
        Assemble a W3C Verifiable Presentation JSON envelope.

        The full credential JWTs are embedded.  If disclosed_claims is given,
        a `disclosures` field is added to document the selective consent.

        Args:
            holder_did (str): The holder's DID.
            verifier_org (Organization | None): Receiving organisation.
            credentials (list[Credential]): Credentials to embed.
            disclosed_claims (list[str] | None): Claim names flagged as shared.

        Returns:
            str: JSON-encoded presentation string.
        """
        vp_payload = {
            "@context": ["https://www.w3.org/2018/credentials/v1"],
            "type": ["VerifiablePresentation"],
            "id": f"urn:uuid:{_uuid.uuid4()}",
            "holder": holder_did,
            "verifier": verifier_org.organization_did if verifier_org else None,
            "verifiableCredential": [c.credential_jwt for c in credentials],
            "created": timezone.now().isoformat(),
        }

        if disclosed_claims:
            disclosed_set = set(disclosed_claims)
            always_shared_keys = {
                "full_name", "fullname", "full_name",
                "national_id", "nationalid", "nid", "fin", "verified_id", "verifiedid",
                "organization_name", "issuer_id", "issuer_name", "issuername", "organizationname"
            }
            disclosures = []
            for c in credentials:
                shared_claims = {
                    key: value
                    for key, value in self._extract_claim_map(c).items()
                    if key in disclosed_set or str(key).lower().replace("_", "").replace(" ", "") in always_shared_keys
                }
                disclosures.append(
                    {"credential_id": str(c.id), "disclosed_claims": shared_claims}
                )
            vp_payload["disclosures"] = disclosures

        return json.dumps(vp_payload)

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

    def _log_audit(self, user, action: str, entity_type: str, entity_id) -> None:
        """Write an audit trail entry for every presentation event."""
        from audit.services import AuditService
        AuditService.log(
            user=user,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
        )
