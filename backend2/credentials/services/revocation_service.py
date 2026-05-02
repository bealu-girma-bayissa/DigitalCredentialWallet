"""
credentials/services/revocation_service.py  —  Layer 3: The Trust Layer

Responsibility: Provide the "kill-switch" for issued credentials.

How revocation works:
    - A `Revocation` row is inserted for the credential.
    - The `Credential.status` is flipped to 'revoked'.
    - The verification layer checks for this row on every verification.

How editing works (future):
    - The OLD credential is revoked (added to the blacklist).
    - A NEW credential is issued with the corrected data.
    - This pattern preserves the immutability guarantee on credential_jwt.

The revocation check used by the verification layer is also housed here
so that the "is this credential dead?" logic lives in one place.
"""
from django.db import transaction

from credentials.models.credentials import Credential, Revocation


class RevocationService:
    """Handles credential revocation and revocation status queries."""

    @transaction.atomic
    def revoke_credential(self, revoker, credential_id, reason: str) -> Revocation:
        """
        Revoke a credential and record the reason.

        The revoker must be a member of the organisation that issued the
        credential — enforcement is the caller's responsibility (enforced
        in the view via IsIssuer permission check).

        Args:
            revoker (User): The staff member performing the revocation.
            credential_id (UUID): Primary key of the Credential to revoke.
            reason (str): Human-readable reason for revocation.

        Returns:
            Revocation: The newly created revocation record.

        Raises:
            ValueError: If the credential does not exist.
            PermissionError: If the revoker is not from the issuing org.
        """
        credential = self._fetch_credential(credential_id)
        self._assert_revoker_belongs_to_issuing_org(revoker, credential)

        # Prevent duplicate revocation writes.
        if Revocation.objects.filter(credential=credential).exists():
            raise ValueError("Credential is already revoked.")

        revocation = Revocation.objects.create(
            credential=credential,
            revoked_by=revoker,
            reason=reason,
        )

        # Flip credential status so queries on `Credential.status` reflect
        # the revocation immediately (e.g. the holder's wallet listing).
        credential.status = Credential.Status.REVOKED
        credential.save(update_fields=["status"])

        self._log_audit(
            user=revoker,
            action="credential_revoked",
            entity_type="Credential",
            entity_id=credential.id,
        )
        return revocation

    # ------------------------------------------------------------------
    # Query helper used by verification layer
    # ------------------------------------------------------------------

    def is_revoked(self, credential: Credential) -> bool:
        """
        Check whether a credential appears in the revocation blacklist.

        Why a direct EXISTS query instead of checking credential.status?
            The status field can be stale if cached.  The Revocation table is
            the canonical kill-switch, so we always query it directly.

        Args:
            credential (Credential): The credential to check.

        Returns:
            bool: True if a Revocation row exists for this credential.
        """
        return Revocation.objects.filter(credential=credential).exists()

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    def _fetch_credential(self, credential_id) -> Credential:
        """
        Fetch a Credential by primary key.

        Args:
            credential_id (UUID): The credential's primary key.

        Returns:
            Credential: The matching Credential record.

        Raises:
            ValueError: If no matching Credential is found.
        """
        try:
            return Credential.objects.get(id=credential_id)
        except Credential.DoesNotExist:
            raise ValueError("Credential does not exist.")

    def _assert_revoker_belongs_to_issuing_org(self, revoker, credential: Credential) -> None:
        """
        Raise PermissionError if the revoker is not a member of the
        organisation that issued the credential.

        Args:
            revoker (User): User attempting revocation.
            credential (Credential): The credential being revoked.

        Raises:
            PermissionError: If membership check fails.
        """
        from organizations.models import OrganizationMember

        is_member = OrganizationMember.objects.filter(
            user=revoker,
            organization=credential.organization,
            is_active=True,
        ).exists()

        if not is_member:
            raise PermissionError(
                "Only members of the issuing organisation can revoke credentials."
            )

    def _log_audit(self, user, action: str, entity_type: str, entity_id) -> None:
        """Write an audit trail entry for every revocation event."""
        from audit.services import AuditService
        AuditService.log(
            user=user,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
        )
