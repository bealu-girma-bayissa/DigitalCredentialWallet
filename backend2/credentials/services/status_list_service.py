"""
Status List Service

Manages W3C Bitstring Status Lists for efficient revocation checking.
"""

from __future__ import annotations

import logging
from typing import Optional, List
from django.db import transaction
from django.utils import timezone
from django.core.exceptions import ValidationError
from django.conf import settings

from credentials.models import (
    StatusList,
    StatusListEntry,
    RevocationEvent,
    Credential,
    CredentialType,
)

logger = logging.getLogger(__name__)


class StatusListService:
    """
    Service for managing W3C Bitstring Status Lists.
    
    Handles:
    - Status list creation and versioning
    - Credential entry allocation
    - Revocation status updates
    - Status list publication
    """
    
    # Maximum credentials per status list (16KB = 131,072 bits)
    MAX_CREDENTIALS_PER_LIST = 131072

    @staticmethod
    def get_public_url(status_list: StatusList) -> str:
        """Canonical URL for the status list credential referenced in issued VCs."""
        if status_list.published_url:
            return status_list.published_url
        base = getattr(settings, 'API_PUBLIC_BASE_URL', 'http://localhost:8000/api').rstrip('/')
        return f"{base}/status-lists/{status_list.id}/"

    @staticmethod
    def build_credential_status(status_list: StatusList, index: int) -> dict:
        """W3C StatusList2021 entry for embedding in ``vc.credentialStatus``."""
        status_url = StatusListService.get_public_url(status_list)
        return {
            "id": f"{status_url}#{index}",
            "type": "StatusList2021Entry",
            "statusPurpose": "revocation",
            "statusListIndex": str(index),
            "statusListCredential": status_url,
        }

    @staticmethod
    def reserve_index(
        issuer_did: str,
        credential_type: CredentialType,
    ) -> tuple[StatusList, int]:
        """
        Reserve the next bit index before signing a credential JWT.

        The caller must attach the credential with ``attach_entry`` after save.
        """
        status_list = StatusListService.get_active_status_list(issuer_did, credential_type)
        if status_list is None:
            status_list = StatusListService.create_status_list(
                issuer_did=issuer_did,
                credential_type=credential_type,
            )

        if status_list.is_full():
            status_list = StatusListService._create_next_version(status_list)

        used_indices = set(
            StatusListEntry.objects.filter(status_list=status_list).values_list('index', flat=True)
        )
        index = 0
        while index in used_indices:
            index += 1

        if index >= status_list.length:
            raise ValidationError("No space available in status list")

        public_url = StatusListService.get_public_url(status_list)
        if status_list.published_url != public_url:
            status_list.published_url = public_url
            status_list.save(update_fields=['published_url', 'updated_at'])

        return status_list, index

    @staticmethod
    @transaction.atomic
    def attach_entry(
        credential: Credential,
        status_list: StatusList,
        index: int,
    ) -> StatusListEntry:
        """Bind a reserved status-list index to a persisted credential."""
        if StatusListEntry.objects.filter(status_list=status_list, index=index).exists():
            raise ValidationError(f"Status list index {index} is already allocated")

        entry = StatusListEntry.objects.create(
            credential=credential,
            status_list=status_list,
            index=index,
        )
        status_list.allocated_count += 1
        status_list.save(update_fields=['allocated_count', 'updated_at'])
        logger.info(
            "Attached credential %s to status list index %s",
            credential.id,
            index,
        )
        return entry

    @staticmethod
    def as_status_list_credential(status_list: StatusList) -> dict:
        """Serialize a status list as a W3C BitstringStatusListCredential."""
        return {
            "@context": [
                "https://www.w3.org/ns/credentials/v2",
                "https://www.w3.org/ns/credentials/statuslist/v1",
            ],
            "id": StatusListService.get_public_url(status_list),
            "type": ["VerifiableCredential", "BitstringStatusListCredential"],
            "issuer": status_list.issuer_did,
            "validFrom": status_list.published_at.isoformat(),
            "credentialSubject": {
                "id": f"{StatusListService.get_public_url(status_list)}#list",
                "type": "BitstringStatusList",
                "statusPurpose": "revocation",
                "encodedList": status_list.bitstring,
            },
        }
    
    @staticmethod
    def create_status_list(
        issuer_did: str,
        credential_type: CredentialType,
        version: int = 1,
        metadata: Optional[dict] = None,
    ) -> StatusList:
        """
        Create a new status list.
        
        Args:
            issuer_did: DID of the issuer
            credential_type: Credential type this list applies to
            version: Version number (default 1)
            metadata: Additional metadata
        
        Returns:
            Created StatusList instance
        
        Raises:
            ValidationError: If status list already exists
        """
        if StatusList.objects.filter(
            issuer_did=issuer_did,
            credential_type=credential_type,
            version=version,
        ).exists():
            raise ValidationError(
                f"Status list v{version} already exists for {credential_type.name}"
            )
        
        # Initialize empty bitstring (16KB)
        empty_bitstring = b'\x00' * 16384  # 131,072 bits
        
        status_list = StatusList.objects.create(
            issuer_did=issuer_did,
            credential_type=credential_type,
            version=version,
            metadata=metadata or {},
        )
        
        status_list.set_bitstring_bytes(empty_bitstring)
        status_list.save()
        
        logger.info(
            f"Created status list for {credential_type.name} v{version} "
            f"(issuer: {issuer_did})"
        )
        
        return status_list
    
    @staticmethod
    def allocate_entry(
        credential: Credential,
        status_list: Optional[StatusList] = None,
    ) -> StatusListEntry:
        """
        Allocate an entry in a status list for a credential.
        
        Args:
            credential: Credential to allocate entry for
            status_list: Status list to use (creates if not provided)
        
        Returns:
            Created StatusListEntry instance
        
        Raises:
            ValidationError: If no space available
        """
        # Get or create status list
        if status_list is None:
            status_list = StatusListService._get_or_create_status_list(credential)
        
        # Check if list is full
        if status_list.is_full():
            # Create next version
            status_list = StatusListService._create_next_version(status_list)
        
        # Find next available index
        used_indices = set(
            StatusListEntry.objects.filter(status_list=status_list)
            .values_list('index', flat=True)
        )
        
        index = 0
        while index in used_indices:
            index += 1
        
        if index >= status_list.length:
            raise ValidationError("No space available in status list")
        
        entry = StatusListEntry.objects.create(
            credential=credential,
            status_list=status_list,
            index=index,
        )
        
        # Increment allocated count
        status_list.allocated_count += 1
        status_list.save()
        
        logger.info(
            f"Allocated entry {index} in status list for credential {credential.id}"
        )
        
        return entry
    
    @staticmethod
    def revoke_credential(
        credential: Credential,
        reason: str = '',
        performed_by=None,
        ip_address: Optional[str] = None,
    ) -> RevocationEvent:
        """
        Revoke a credential by updating its status list entry.
        
        Args:
            credential: Credential to revoke
            reason: Reason for revocation
            performed_by: User performing revocation
            ip_address: IP address of requester
        
        Returns:
            Created RevocationEvent instance
        
        Raises:
            ValidationError: If credential not in status list
        """
        try:
            entry = StatusListEntry.objects.get(credential=credential)
        except StatusListEntry.DoesNotExist:
            raise ValidationError(
                f"Credential {credential.id} not found in status list"
            )
        
        status_list = entry.status_list
        
        # Set bit to revoke
        status_list.set_bit(entry.index, value=True)
        status_list.save()
        
        # Update credential status
        credential.status = Credential.Status.REVOKED
        credential.save()
        
        # Log event
        event = RevocationEvent.objects.create(
            credential=credential,
            event_type=RevocationEvent.EventType.REVOKED,
            reason=reason,
            performed_by=performed_by,
            ip_address=ip_address,
            status_list=status_list,
        )
        
        logger.info(
            f"Revoked credential {credential.id} in status list "
            f"(reason: {reason})"
        )
        
        return event
    
    @staticmethod
    def unrevoke_credential(
        credential: Credential,
        reason: str = '',
        performed_by=None,
        ip_address: Optional[str] = None,
    ) -> RevocationEvent:
        """
        Unrevoke a credential by updating its status list entry.
        
        Args:
            credential: Credential to unrevoke
            reason: Reason for unrevocation
            performed_by: User performing unrevocation
            ip_address: IP address of requester
        
        Returns:
            Created RevocationEvent instance
        
        Raises:
            ValidationError: If credential not in status list
        """
        try:
            entry = StatusListEntry.objects.get(credential=credential)
        except StatusListEntry.DoesNotExist:
            raise ValidationError(
                f"Credential {credential.id} not found in status list"
            )
        
        status_list = entry.status_list
        
        # Clear bit to unrevoke
        status_list.set_bit(entry.index, value=False)
        status_list.save()
        
        # Update credential status
        credential.status = Credential.Status.ACTIVE
        credential.save()
        
        # Log event
        event = RevocationEvent.objects.create(
            credential=credential,
            event_type=RevocationEvent.EventType.UNREVOKED,
            reason=reason,
            performed_by=performed_by,
            ip_address=ip_address,
            status_list=status_list,
        )
        
        logger.info(
            f"Unrevoked credential {credential.id} in status list "
            f"(reason: {reason})"
        )
        
        return event
    
    @staticmethod
    def is_revoked(credential: Credential) -> bool:
        """
        Check if a credential is revoked.
        
        Args:
            credential: Credential to check
        
        Returns:
            True if credential is revoked
        """
        try:
            entry = StatusListEntry.objects.get(credential=credential)
            return entry.status_list.is_bit_set(entry.index)
        except StatusListEntry.DoesNotExist:
            # Not in status list yet, assume active
            return False
    
    @staticmethod
    def publish_status_list(
        status_list: StatusList,
        published_url: str,
    ) -> StatusList:
        """
        Publish a status list to a URL.
        
        Args:
            status_list: Status list to publish
            published_url: URL where list is published
        
        Returns:
            Updated StatusList instance
        """
        status_list.published_url = published_url
        status_list.published_at = timezone.now()
        status_list.save()
        
        logger.info(
            f"Published status list {status_list.id} to {published_url}"
        )
        
        return status_list
    
    @staticmethod
    def get_active_status_list(
        issuer_did: str,
        credential_type: CredentialType,
    ) -> Optional[StatusList]:
        """
        Get the active status list for an issuer and credential type.
        
        Args:
            issuer_did: DID of the issuer
            credential_type: Credential type
        
        Returns:
            Active StatusList or None
        """
        return StatusList.objects.filter(
            issuer_did=issuer_did,
            credential_type=credential_type,
            status=StatusList.Status.ACTIVE,
        ).order_by('-version').first()
    
    @staticmethod
    def get_revocation_status(
        credential: Credential,
    ) -> dict:
        """
        Get detailed revocation status for a credential.
        
        Args:
            credential: Credential to check
        
        Returns:
            Dictionary with revocation status details
        """
        try:
            entry = StatusListEntry.objects.get(credential=credential)
            is_revoked = entry.status_list.is_bit_set(entry.index)
            
            return {
                'credential_id': str(credential.id),
                'is_revoked': is_revoked,
                'status_list_id': str(entry.status_list.id),
                'status_list_index': entry.index,
                'status_list_url': entry.status_list.published_url,
                'status_list_version': entry.status_list.version,
            }
        except StatusListEntry.DoesNotExist:
            return {
                'credential_id': str(credential.id),
                'is_revoked': False,
                'status_list_id': None,
                'status_list_index': None,
                'status_list_url': None,
                'status_list_version': None,
            }
    
    # Private helper methods
    
    @staticmethod
    def _get_or_create_status_list(credential: Credential) -> StatusList:
        """Get or create status list for a credential."""
        status_list = StatusListService.get_active_status_list(
            issuer_did=credential.issuer_did,
            credential_type=credential.credential_type,
        )
        
        if status_list is None:
            status_list = StatusListService.create_status_list(
                issuer_did=credential.issuer_did,
                credential_type=credential.credential_type,
            )
        
        return status_list
    
    @staticmethod
    def _create_next_version(current_list: StatusList) -> StatusList:
        """Create next version of a status list."""
        next_version = current_list.version + 1
        
        new_list = StatusListService.create_status_list(
            issuer_did=current_list.issuer_did,
            credential_type=current_list.credential_type,
            version=next_version,
            metadata=current_list.metadata,
        )
        
        # Link versions
        current_list.next_status_list = new_list
        current_list.status = StatusList.Status.ARCHIVED
        current_list.save()
        
        logger.info(
            f"Created next version of status list: v{next_version}"
        )
        
        return new_list
