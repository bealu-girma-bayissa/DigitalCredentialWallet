"""
Bitstring Status List Models

Implements W3C Bitstring Status List v1.0 for efficient revocation checking.
https://www.w3.org/TR/vc-bitstring-status-list/
"""

from __future__ import annotations

import uuid
import base64
from django.db import models
from django.utils import timezone
from django.conf import settings


class StatusList(models.Model):
    """
    A bitstring status list for tracking credential revocation status.
    
    Each bit represents the status of a credential:
    - 0 = active/valid
    - 1 = revoked/invalid
    
    Supports up to 131,072 credentials per list (16KB = 131,072 bits).
    """
    
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        ARCHIVED = 'archived', 'Archived'
        DEPRECATED = 'deprecated', 'Deprecated'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Issuer and credential type
    issuer_did = models.CharField(
        max_length=255,
        db_index=True,
        help_text='DID of the issuer'
    )
    credential_type = models.ForeignKey(
        'credentials.CredentialType',
        on_delete=models.PROTECT,
        related_name='status_lists',
        help_text='Credential type this list applies to'
    )
    
    # Status list metadata
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True
    )
    
    # Bitstring data (base64 encoded)
    bitstring = models.TextField(
        help_text='Base64-encoded bitstring (max 16KB = 131,072 bits)'
    )
    
    # Tracking
    length = models.IntegerField(
        default=0,
        help_text='Number of bits in the bitstring'
    )
    allocated_count = models.IntegerField(
        default=0,
        help_text='Number of credentials allocated in this list'
    )
    revoked_count = models.IntegerField(
        default=0,
        help_text='Number of revoked credentials in this list'
    )
    
    # Publication
    published_at = models.DateTimeField(
        default=timezone.now,
        help_text='When this status list was published'
    )
    published_url = models.URLField(
        blank=True,
        help_text='URL where this status list is published'
    )
    
    # Versioning
    version = models.IntegerField(
        default=1,
        help_text='Version number of this status list'
    )
    next_status_list = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='previous_status_list',
        help_text='Link to next version of this status list'
    )
    
    # Metadata
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text='Additional metadata'
    )
    
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'status_lists'
        verbose_name = 'Status List'
        verbose_name_plural = 'Status Lists'
        unique_together = [['issuer_did', 'credential_type', 'version']]
        ordering = ['-version', '-created_at']
        indexes = [
            models.Index(fields=['issuer_did', 'status']),
            models.Index(fields=['credential_type', 'status']),
            models.Index(fields=['published_at']),
        ]
    
    def __str__(self) -> str:
        return f"StatusList {self.credential_type.name} v{self.version}"
    
    def get_bitstring_bytes(self) -> bytes:
        """Decode base64 bitstring to bytes."""
        return base64.b64decode(self.bitstring)
    
    def set_bitstring_bytes(self, data: bytes) -> None:
        """Encode bytes to base64 bitstring."""
        self.bitstring = base64.b64encode(data).decode('utf-8')
        self.length = len(data) * 8
    
    def is_bit_set(self, index: int) -> bool:
        """Check if a specific bit is set (revoked)."""
        if index >= self.length:
            return False
        
        data = self.get_bitstring_bytes()
        byte_index = index // 8
        bit_index = 7 - (index % 8)  # MSB first
    
        return bool((data[byte_index] >> bit_index) & 1)
    
    def set_bit(self, index: int, value: bool = True) -> None:
        """Set a specific bit (revoke/unrevoke)."""
        if index >= self.length:
            raise ValueError(f"Bit index {index} out of range (max {self.length})")
        
        data = bytearray(self.get_bitstring_bytes())
        byte_index = index // 8
        bit_index = 7 - (index % 8)  # MSB first
        
        if value:
            data[byte_index] |= (1 << bit_index)
            if not self.is_bit_set(index):
                self.revoked_count += 1
        else:
            data[byte_index] &= ~(1 << bit_index)
            if self.is_bit_set(index):
                self.revoked_count -= 1
        
        self.set_bitstring_bytes(bytes(data))
    
    def is_full(self) -> bool:
        """Check if status list is at capacity."""
        return self.allocated_count >= self.length


class StatusListEntry(models.Model):
    """
    Maps a credential to its position in a status list.
    
    Enables efficient revocation checking without scanning all credentials.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Credential reference
    credential = models.OneToOneField(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='status_list_entry',
        help_text='The credential this entry tracks'
    )
    
    # Status list reference
    status_list = models.ForeignKey(
        StatusList,
        on_delete=models.PROTECT,
        related_name='entries',
        help_text='The status list containing this entry'
    )
    
    # Position in bitstring
    index = models.IntegerField(
        help_text='Bit index in the status list (0-based)'
    )
    
    # Tracking
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'status_list_entries'
        verbose_name = 'Status List Entry'
        verbose_name_plural = 'Status List Entries'
        unique_together = [['status_list', 'index']]
        ordering = ['index']
        indexes = [
            models.Index(fields=['credential']),
            models.Index(fields=['status_list', 'index']),
        ]
    
    def __str__(self) -> str:
        return f"Entry {self.index} in {self.status_list}"


class RevocationEvent(models.Model):
    """
    Audit trail for revocation events.
    
    Tracks when credentials are revoked and why.
    """
    
    class EventType(models.TextChoices):
        REVOKED = 'revoked', 'Revoked'
        UNREVOKED = 'unrevoked', 'Unrevoked'
        SUSPENDED = 'suspended', 'Suspended'
        UNSUSPENDED = 'unsuspended', 'Unsuspended'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Event details
    credential = models.ForeignKey(
        'credentials.Credential',
        on_delete=models.CASCADE,
        related_name='revocation_events',
        help_text='The credential affected by this event'
    )
    
    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices,
        db_index=True
    )
    
    reason = models.TextField(
        blank=True,
        help_text='Reason for the revocation event'
    )
    
    # Audit trail
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revocation_events'
    )
    
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        help_text='IP address of the requester'
    )
    
    # Status list reference
    status_list = models.ForeignKey(
        StatusList,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revocation_events',
        help_text='Status list that was updated'
    )
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'revocation_events'
        verbose_name = 'Revocation Event'
        verbose_name_plural = 'Revocation Events'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['credential', 'event_type']),
            models.Index(fields=['event_type', 'created_at']),
            models.Index(fields=['status_list']),
        ]
    
    def __str__(self) -> str:
        return f"{self.get_event_type_display()} - {self.credential.credential_uuid}"
