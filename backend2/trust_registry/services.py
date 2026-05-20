"""
Trust Registry Services

Manages issuer accreditations, verifier authorizations, and credential type authorizations.
"""

from __future__ import annotations

import logging
from datetime import timedelta
from typing import Optional, List, Dict, Any

from django.utils import timezone
from django.db import transaction
from django.core.exceptions import ValidationError

from .models import (
    IssuerAccreditation,
    CredentialTypeAuthorization,
    VerifierAuthorization,
    AccreditationAuditLog,
)
from organizations.models import Organization
from credentials.models import CredentialType

logger = logging.getLogger(__name__)


class IssuerAccreditationService:
    """
    Service for managing issuer accreditations.
    
    Handles:
    - Accreditation creation and approval
    - Accreditation suspension and revocation
    - Accreditation renewal
    - Trust score calculation
    """
    
    @staticmethod
    def create_accreditation(
        organization: Organization,
        issuer_did: str,
        valid_until: timezone.datetime,
        accreditation_type: str = IssuerAccreditation.AccreditationType.PROVISIONAL,
        accreditation_level: int = 1,
        accredited_by=None,
        notes: str = '',
        metadata: Optional[Dict[str, Any]] = None,
    ) -> IssuerAccreditation:
        """
        Create a new issuer accreditation.
        
        Args:
            organization: Organization to accredit
            issuer_did: DID of the issuer
            valid_until: Accreditation expiration date
            accreditation_type: Type of accreditation
            accreditation_level: Accreditation level (1-5)
            accredited_by: User performing accreditation
            notes: Accreditation notes
            metadata: Additional metadata
        
        Returns:
            Created IssuerAccreditation instance
        
        Raises:
            ValidationError: If organization already has accreditation
        """
        if IssuerAccreditation.objects.filter(organization=organization).exists():
            raise ValidationError(
                f"Organization {organization.name} already has an accreditation"
            )
        
        if valid_until <= timezone.now():
            raise ValidationError("Accreditation expiration date must be in the future")
        
        accreditation = IssuerAccreditation.objects.create(
            organization=organization,
            issuer_did=issuer_did,
            valid_until=valid_until,
            accreditation_type=accreditation_type,
            accreditation_level=accreditation_level,
            accredited_by=accredited_by,
            accreditation_notes=notes,
            accreditation_metadata=metadata or {},
        )
        
        # Log creation
        AccreditationAuditLog.objects.create(
            issuer_accreditation=accreditation,
            action=AccreditationAuditLog.Action.CREATED,
            description=f"Accreditation created for {organization.name}",
            performed_by=accredited_by,
            new_values={
                'organization': str(organization.id),
                'issuer_did': issuer_did,
                'accreditation_type': accreditation_type,
            },
        )
        
        logger.info(
            f"Created issuer accreditation for {organization.name} "
            f"(DID: {issuer_did})"
        )
        
        return accreditation
    
    @staticmethod
    def approve_accreditation(
        accreditation: IssuerAccreditation,
        approved_by=None,
        notes: str = '',
    ) -> IssuerAccreditation:
        """
        Approve a pending accreditation.
        
        Args:
            accreditation: Accreditation to approve
            approved_by: User approving accreditation
            notes: Approval notes
        
        Returns:
            Updated IssuerAccreditation instance
        """
        if accreditation.status != IssuerAccreditation.Status.PENDING:
            raise ValidationError(
                f"Cannot approve accreditation with status {accreditation.status}"
            )
        
        old_status = accreditation.status
        accreditation.status = IssuerAccreditation.Status.APPROVED
        accreditation.accredited_by = approved_by
        accreditation.accreditation_notes = notes
        accreditation.save()
        
        # Log approval
        AccreditationAuditLog.objects.create(
            issuer_accreditation=accreditation,
            action=AccreditationAuditLog.Action.APPROVED,
            description=f"Accreditation approved for {accreditation.organization.name}",
            performed_by=approved_by,
            old_values={'status': old_status},
            new_values={'status': accreditation.status},
        )
        
        logger.info(
            f"Approved issuer accreditation for {accreditation.organization.name}"
        )
        
        return accreditation
    
    @staticmethod
    def suspend_accreditation(
        accreditation: IssuerAccreditation,
        reason: str,
        suspended_by=None,
    ) -> IssuerAccreditation:
        """
        Suspend an accreditation.
        
        Args:
            accreditation: Accreditation to suspend
            reason: Suspension reason
            suspended_by: User suspending accreditation
        
        Returns:
            Updated IssuerAccreditation instance
        """
        old_status = accreditation.status
        accreditation.status = IssuerAccreditation.Status.SUSPENDED
        accreditation.suspended_at = timezone.now()
        accreditation.suspended_by = suspended_by
        accreditation.suspension_reason = reason
        accreditation.save()
        
        # Log suspension
        AccreditationAuditLog.objects.create(
            issuer_accreditation=accreditation,
            action=AccreditationAuditLog.Action.SUSPENDED,
            description=f"Accreditation suspended: {reason}",
            performed_by=suspended_by,
            old_values={'status': old_status},
            new_values={'status': accreditation.status},
        )
        
        logger.warning(
            f"Suspended issuer accreditation for {accreditation.organization.name}: {reason}"
        )
        
        return accreditation
    
    @staticmethod
    def revoke_accreditation(
        accreditation: IssuerAccreditation,
        reason: str,
        revoked_by=None,
    ) -> IssuerAccreditation:
        """
        Revoke an accreditation.
        
        Args:
            accreditation: Accreditation to revoke
            reason: Revocation reason
            revoked_by: User revoking accreditation
        
        Returns:
            Updated IssuerAccreditation instance
        """
        old_status = accreditation.status
        accreditation.status = IssuerAccreditation.Status.REVOKED
        accreditation.revoked_at = timezone.now()
        accreditation.revoked_by = revoked_by
        accreditation.revocation_reason = reason
        accreditation.save()
        
        # Log revocation
        AccreditationAuditLog.objects.create(
            issuer_accreditation=accreditation,
            action=AccreditationAuditLog.Action.REVOKED,
            description=f"Accreditation revoked: {reason}",
            performed_by=revoked_by,
            old_values={'status': old_status},
            new_values={'status': accreditation.status},
        )
        
        logger.warning(
            f"Revoked issuer accreditation for {accreditation.organization.name}: {reason}"
        )
        
        return accreditation
    
    @staticmethod
    def renew_accreditation(
        accreditation: IssuerAccreditation,
        valid_until: timezone.datetime,
        renewed_by=None,
    ) -> IssuerAccreditation:
        """
        Renew an accreditation.
        
        Args:
            accreditation: Accreditation to renew
            valid_until: New expiration date
            renewed_by: User renewing accreditation
        
        Returns:
            Updated IssuerAccreditation instance
        """
        if valid_until <= timezone.now():
            raise ValidationError("Renewal expiration date must be in the future")
        
        old_valid_until = accreditation.valid_until
        accreditation.valid_until = valid_until
        accreditation.status = IssuerAccreditation.Status.APPROVED
        accreditation.save()
        
        # Log renewal
        AccreditationAuditLog.objects.create(
            issuer_accreditation=accreditation,
            action=AccreditationAuditLog.Action.RENEWED,
            description=f"Accreditation renewed until {valid_until}",
            performed_by=renewed_by,
            old_values={'valid_until': str(old_valid_until)},
            new_values={'valid_until': str(valid_until)},
        )
        
        logger.info(
            f"Renewed issuer accreditation for {accreditation.organization.name} "
            f"until {valid_until}"
        )
        
        return accreditation
    
    @staticmethod
    def update_trust_score(
        accreditation: IssuerAccreditation,
        score: float,
    ) -> IssuerAccreditation:
        """
        Update trust score for an accreditation.
        
        Args:
            accreditation: Accreditation to update
            score: New trust score (0.0-1.0)
        
        Returns:
            Updated IssuerAccreditation instance
        """
        if not 0.0 <= score <= 1.0:
            raise ValidationError("Trust score must be between 0.0 and 1.0")
        
        accreditation.trust_score = score
        accreditation.save()
        
        logger.info(
            f"Updated trust score for {accreditation.organization.name} to {score}"
        )
        
        return accreditation


class CredentialTypeAuthorizationService:
    """
    Service for managing credential type authorizations.
    
    Handles:
    - Authorization creation and approval
    - Authorization suspension and revocation
    - Issuance quota tracking
    """
    
    @staticmethod
    def authorize_credential_type(
        issuer_accreditation: IssuerAccreditation,
        credential_type: CredentialType,
        valid_until: timezone.datetime,
        max_issuances_per_month: Optional[int] = None,
        authorized_by=None,
        notes: str = '',
        metadata: Optional[Dict[str, Any]] = None,
    ) -> CredentialTypeAuthorization:
        """
        Authorize an issuer to issue a credential type.
        
        Args:
            issuer_accreditation: Issuer accreditation
            credential_type: Credential type to authorize
            valid_until: Authorization expiration date
            max_issuances_per_month: Maximum issuances per month
            authorized_by: User authorizing
            notes: Authorization notes
            metadata: Additional metadata
        
        Returns:
            Created CredentialTypeAuthorization instance
        
        Raises:
            ValidationError: If authorization already exists
        """
        if CredentialTypeAuthorization.objects.filter(
            issuer_accreditation=issuer_accreditation,
            credential_type=credential_type,
        ).exists():
            raise ValidationError(
                f"Authorization already exists for {credential_type.name}"
            )
        
        if valid_until <= timezone.now():
            raise ValidationError("Authorization expiration date must be in the future")
        
        authorization = CredentialTypeAuthorization.objects.create(
            issuer_accreditation=issuer_accreditation,
            credential_type=credential_type,
            valid_until=valid_until,
            max_issuances_per_month=max_issuances_per_month,
            authorized_by=authorized_by,
            authorization_notes=notes,
            authorization_metadata=metadata or {},
        )
        
        # Log creation
        AccreditationAuditLog.objects.create(
            issuer_accreditation=issuer_accreditation,
            action=AccreditationAuditLog.Action.CREDENTIAL_TYPE_ADDED,
            description=f"Credential type {credential_type.name} authorized",
            performed_by=authorized_by,
            new_values={
                'credential_type': str(credential_type.id),
                'credential_type_name': credential_type.name,
            },
        )
        
        logger.info(
            f"Authorized {issuer_accreditation.organization.name} "
            f"to issue {credential_type.name}"
        )
        
        return authorization
    
    @staticmethod
    def approve_authorization(
        authorization: CredentialTypeAuthorization,
        approved_by=None,
        notes: str = '',
    ) -> CredentialTypeAuthorization:
        """
        Approve a pending authorization.
        
        Args:
            authorization: Authorization to approve
            approved_by: User approving
            notes: Approval notes
        
        Returns:
            Updated CredentialTypeAuthorization instance
        """
        if authorization.status != CredentialTypeAuthorization.Status.PENDING:
            raise ValidationError(
                f"Cannot approve authorization with status {authorization.status}"
            )
        
        old_status = authorization.status
        authorization.status = CredentialTypeAuthorization.Status.APPROVED
        authorization.authorized_by = approved_by
        authorization.authorization_notes = notes
        authorization.save()
        
        # Log approval
        AccreditationAuditLog.objects.create(
            issuer_accreditation=authorization.issuer_accreditation,
            action=AccreditationAuditLog.Action.APPROVED,
            description=f"Authorization approved for {authorization.credential_type.name}",
            performed_by=approved_by,
            old_values={'status': old_status},
            new_values={'status': authorization.status},
        )
        
        logger.info(
            f"Approved authorization for {authorization.credential_type.name}"
        )
        
        return authorization
    
    @staticmethod
    def suspend_authorization(
        authorization: CredentialTypeAuthorization,
        reason: str,
        suspended_by=None,
    ) -> CredentialTypeAuthorization:
        """
        Suspend an authorization.
        
        Args:
            authorization: Authorization to suspend
            reason: Suspension reason
            suspended_by: User suspending
        
        Returns:
            Updated CredentialTypeAuthorization instance
        """
        old_status = authorization.status
        authorization.status = CredentialTypeAuthorization.Status.SUSPENDED
        authorization.suspended_at = timezone.now()
        authorization.suspended_by = suspended_by
        authorization.suspension_reason = reason
        authorization.save()
        
        # Log suspension
        AccreditationAuditLog.objects.create(
            issuer_accreditation=authorization.issuer_accreditation,
            action=AccreditationAuditLog.Action.SUSPENDED,
            description=f"Authorization suspended: {reason}",
            performed_by=suspended_by,
            old_values={'status': old_status},
            new_values={'status': authorization.status},
        )
        
        logger.warning(
            f"Suspended authorization for {authorization.credential_type.name}: {reason}"
        )
        
        return authorization
    
    @staticmethod
    def revoke_authorization(
        authorization: CredentialTypeAuthorization,
        reason: str,
        revoked_by=None,
    ) -> CredentialTypeAuthorization:
        """
        Revoke an authorization.
        
        Args:
            authorization: Authorization to revoke
            reason: Revocation reason
            revoked_by: User revoking
        
        Returns:
            Updated CredentialTypeAuthorization instance
        """
        old_status = authorization.status
        authorization.status = CredentialTypeAuthorization.Status.REVOKED
        authorization.revoked_at = timezone.now()
        authorization.revoked_by = revoked_by
        authorization.revocation_reason = reason
        authorization.save()
        
        # Log revocation
        AccreditationAuditLog.objects.create(
            issuer_accreditation=authorization.issuer_accreditation,
            action=AccreditationAuditLog.Action.REVOKED,
            description=f"Authorization revoked: {reason}",
            performed_by=revoked_by,
            old_values={'status': old_status},
            new_values={'status': authorization.status},
        )
        
        logger.warning(
            f"Revoked authorization for {authorization.credential_type.name}: {reason}"
        )
        
        return authorization
    
    @staticmethod
    def increment_issuance_count(
        authorization: CredentialTypeAuthorization,
    ) -> CredentialTypeAuthorization:
        """
        Increment issuance count for an authorization.
        
        Args:
            authorization: Authorization to update
        
        Returns:
            Updated CredentialTypeAuthorization instance
        
        Raises:
            ValidationError: If quota exceeded
        """
        if not authorization.can_issue():
            raise ValidationError(
                f"Cannot issue: quota exceeded for {authorization.credential_type.name}"
            )
        
        authorization.issuances_this_month += 1
        authorization.total_issuances += 1
        authorization.save()
        
        return authorization


class VerifierAuthorizationService:
    """
    Service for managing verifier authorizations.
    
    Handles:
    - Authorization creation and approval
    - Authorization suspension and revocation
    - Verification quota tracking
    """
    
    @staticmethod
    def authorize_verifier(
        organization: Organization,
        verifier_did: str,
        valid_until: timezone.datetime,
        verification_scope: str = VerifierAuthorization.VerificationScope.LIMITED,
        max_verifications_per_day: Optional[int] = None,
        authorized_by=None,
        notes: str = '',
        metadata: Optional[Dict[str, Any]] = None,
    ) -> VerifierAuthorization:
        """
        Create a verifier authorization.
        
        Args:
            organization: Organization to authorize as verifier
            verifier_did: DID of the verifier
            valid_until: Authorization expiration date
            verification_scope: Scope of verification
            max_verifications_per_day: Maximum verifications per day
            authorized_by: User authorizing
            notes: Authorization notes
            metadata: Additional metadata
        
        Returns:
            Created VerifierAuthorization instance
        
        Raises:
            ValidationError: If organization already has authorization
        """
        if VerifierAuthorization.objects.filter(organization=organization).exists():
            raise ValidationError(
                f"Organization {organization.name} already has a verifier authorization"
            )
        
        if valid_until <= timezone.now():
            raise ValidationError("Authorization expiration date must be in the future")
        
        authorization = VerifierAuthorization.objects.create(
            organization=organization,
            verifier_did=verifier_did,
            valid_until=valid_until,
            verification_scope=verification_scope,
            max_verifications_per_day=max_verifications_per_day,
            authorized_by=authorized_by,
            authorization_notes=notes,
            authorization_metadata=metadata or {},
        )
        
        # Log creation
        AccreditationAuditLog.objects.create(
            verifier_authorization=authorization,
            action=AccreditationAuditLog.Action.CREATED,
            description=f"Verifier authorization created for {organization.name}",
            performed_by=authorized_by,
            new_values={
                'organization': str(organization.id),
                'verifier_did': verifier_did,
                'verification_scope': verification_scope,
            },
        )
        
        logger.info(
            f"Created verifier authorization for {organization.name} "
            f"(DID: {verifier_did})"
        )
        
        return authorization
    
    @staticmethod
    def approve_authorization(
        authorization: VerifierAuthorization,
        approved_by=None,
        notes: str = '',
    ) -> VerifierAuthorization:
        """
        Approve a pending verifier authorization.
        
        Args:
            authorization: Authorization to approve
            approved_by: User approving
            notes: Approval notes
        
        Returns:
            Updated VerifierAuthorization instance
        """
        if authorization.status != VerifierAuthorization.Status.PENDING:
            raise ValidationError(
                f"Cannot approve authorization with status {authorization.status}"
            )
        
        old_status = authorization.status
        authorization.status = VerifierAuthorization.Status.APPROVED
        authorization.authorized_by = approved_by
        authorization.authorization_notes = notes
        authorization.save()
        
        # Log approval
        AccreditationAuditLog.objects.create(
            verifier_authorization=authorization,
            action=AccreditationAuditLog.Action.APPROVED,
            description=f"Verifier authorization approved for {authorization.organization.name}",
            performed_by=approved_by,
            old_values={'status': old_status},
            new_values={'status': authorization.status},
        )
        
        logger.info(
            f"Approved verifier authorization for {authorization.organization.name}"
        )
        
        return authorization
    
    @staticmethod
    def suspend_authorization(
        authorization: VerifierAuthorization,
        reason: str,
        suspended_by=None,
    ) -> VerifierAuthorization:
        """
        Suspend a verifier authorization.
        
        Args:
            authorization: Authorization to suspend
            reason: Suspension reason
            suspended_by: User suspending
        
        Returns:
            Updated VerifierAuthorization instance
        """
        old_status = authorization.status
        authorization.status = VerifierAuthorization.Status.SUSPENDED
        authorization.suspended_at = timezone.now()
        authorization.suspended_by = suspended_by
        authorization.suspension_reason = reason
        authorization.save()
        
        # Log suspension
        AccreditationAuditLog.objects.create(
            verifier_authorization=authorization,
            action=AccreditationAuditLog.Action.SUSPENDED,
            description=f"Verifier authorization suspended: {reason}",
            performed_by=suspended_by,
            old_values={'status': old_status},
            new_values={'status': authorization.status},
        )
        
        logger.warning(
            f"Suspended verifier authorization for {authorization.organization.name}: {reason}"
        )
        
        return authorization
    
    @staticmethod
    def revoke_authorization(
        authorization: VerifierAuthorization,
        reason: str,
        revoked_by=None,
    ) -> VerifierAuthorization:
        """
        Revoke a verifier authorization.
        
        Args:
            authorization: Authorization to revoke
            reason: Revocation reason
            revoked_by: User revoking
        
        Returns:
            Updated VerifierAuthorization instance
        """
        old_status = authorization.status
        authorization.status = VerifierAuthorization.Status.REVOKED
        authorization.revoked_at = timezone.now()
        authorization.revoked_by = revoked_by
        authorization.revocation_reason = reason
        authorization.save()
        
        # Log revocation
        AccreditationAuditLog.objects.create(
            verifier_authorization=authorization,
            action=AccreditationAuditLog.Action.REVOKED,
            description=f"Verifier authorization revoked: {reason}",
            performed_by=revoked_by,
            old_values={'status': old_status},
            new_values={'status': authorization.status},
        )
        
        logger.warning(
            f"Revoked verifier authorization for {authorization.organization.name}: {reason}"
        )
        
        return authorization
    
    @staticmethod
    def increment_verification_count(
        authorization: VerifierAuthorization,
    ) -> VerifierAuthorization:
        """
        Increment verification count for an authorization.
        
        Args:
            authorization: Authorization to update
        
        Returns:
            Updated VerifierAuthorization instance
        
        Raises:
            ValidationError: If quota exceeded
        """
        if not authorization.can_verify():
            raise ValidationError(
                f"Cannot verify: quota exceeded for {authorization.organization.name}"
            )
        
        authorization.verifications_today += 1
        authorization.total_verifications += 1
        authorization.save()
        
        return authorization


class TrustRegistryQueryService:
    """
    Service for querying trust registry information.
    
    Handles:
    - Issuer accreditation lookups
    - Credential type authorization checks
    - Verifier authorization lookups
    - Trust chain validation
    """
    
    @staticmethod
    def get_issuer_accreditation(
        issuer_did: str,
    ) -> Optional[IssuerAccreditation]:
        """
        Get issuer accreditation by DID.
        
        Args:
            issuer_did: DID of the issuer
        
        Returns:
            IssuerAccreditation instance or None
        """
        try:
            return IssuerAccreditation.objects.get(issuer_did=issuer_did)
        except IssuerAccreditation.DoesNotExist:
            return None
    
    @staticmethod
    def is_issuer_accredited(issuer_did: str) -> bool:
        """
        Check if issuer is accredited and valid.
        
        Args:
            issuer_did: DID of the issuer
        
        Returns:
            True if issuer is accredited and valid
        """
        accreditation = TrustRegistryQueryService.get_issuer_accreditation(issuer_did)
        return accreditation is not None and accreditation.is_valid()
    
    @staticmethod
    def can_issue_credential_type(
        issuer_did: str,
        credential_type_id: str,
    ) -> bool:
        """
        Check if issuer can issue a credential type.
        
        Args:
            issuer_did: DID of the issuer
            credential_type_id: ID of the credential type
        
        Returns:
            True if issuer can issue the credential type
        """
        accreditation = TrustRegistryQueryService.get_issuer_accreditation(issuer_did)
        if accreditation is None or not accreditation.is_valid():
            return False
        
        try:
            authorization = CredentialTypeAuthorization.objects.get(
                issuer_accreditation=accreditation,
                credential_type_id=credential_type_id,
            )
            return authorization.is_valid() and authorization.can_issue()
        except CredentialTypeAuthorization.DoesNotExist:
            return False
    
    @staticmethod
    def get_verifier_authorization(
        verifier_did: str,
    ) -> Optional[VerifierAuthorization]:
        """
        Get verifier authorization by DID.
        
        Args:
            verifier_did: DID of the verifier
        
        Returns:
            VerifierAuthorization instance or None
        """
        try:
            return VerifierAuthorization.objects.get(verifier_did=verifier_did)
        except VerifierAuthorization.DoesNotExist:
            return None
    
    @staticmethod
    def is_verifier_authorized(verifier_did: str) -> bool:
        """
        Check if verifier is authorized and valid.
        
        Args:
            verifier_did: DID of the verifier
        
        Returns:
            True if verifier is authorized and valid
        """
        authorization = TrustRegistryQueryService.get_verifier_authorization(verifier_did)
        return authorization is not None and authorization.is_valid()
    
    @staticmethod
    def get_issuer_trust_score(issuer_did: str) -> float:
        """
        Get trust score for an issuer.
        
        Args:
            issuer_did: DID of the issuer
        
        Returns:
            Trust score (0.0-1.0) or 0.0 if not accredited
        """
        accreditation = TrustRegistryQueryService.get_issuer_accreditation(issuer_did)
        if accreditation is None:
            return 0.0
        return accreditation.trust_score
    
    @staticmethod
    def list_accredited_issuers() -> List[IssuerAccreditation]:
        """
        List all accredited issuers.
        
        Returns:
            List of accredited IssuerAccreditation instances
        """
        return IssuerAccreditation.objects.filter(
            status=IssuerAccreditation.Status.APPROVED
        ).order_by('-trust_score')
    
    @staticmethod
    def list_authorized_verifiers() -> List[VerifierAuthorization]:
        """
        List all authorized verifiers.
        
        Returns:
            List of authorized VerifierAuthorization instances
        """
        return VerifierAuthorization.objects.filter(
            status=VerifierAuthorization.Status.APPROVED
        ).order_by('-created_at')
