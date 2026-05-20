"""
Status List Service Tests

Tests for W3C Bitstring Status List implementation.
"""

import pytest
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.utils import timezone

from credentials.models import (
    Credential,
    CredentialType,
    StatusList,
    StatusListEntry,
    RevocationEvent,
)
from credentials.services.status_list_service import StatusListService
from organizations.models import Organization, OrganizationType
from identity.models import Wallet

User = get_user_model()


class StatusListServiceTests(TestCase):
    """Tests for StatusListService."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.user = User.objects.create_user(
            email='issuer@example.com',
            password='testpass123'
        )
        
        self.org_type = OrganizationType.objects.create(
            name='University',
            description='Educational Institution'
        )
        
        self.organization = Organization.objects.create(
            name='Test University',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-uni',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
        
        self.credential_type = CredentialType.objects.create(
            name='University Degree',
            created_by=self.user,
        )
        
        self.wallet = Wallet.objects.create(
            user=self.user,
            wallet_name='Test Wallet',
        )
    
    def test_create_status_list(self):
        """Test creating a status list."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
            version=1,
        )
        
        self.assertIsNotNone(status_list.id)
        self.assertEqual(status_list.version, 1)
        self.assertEqual(status_list.status, StatusList.Status.ACTIVE)
        self.assertEqual(status_list.length, 131072)  # 16KB
        self.assertEqual(status_list.revoked_count, 0)
    
    def test_create_status_list_duplicate(self):
        """Test creating duplicate status list raises error."""
        StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
            version=1,
        )
        
        with self.assertRaises(ValidationError):
            StatusListService.create_status_list(
                issuer_did='did:web:example.com:issuer:test-uni',
                credential_type=self.credential_type,
                version=1,
            )
    
    def test_allocate_entry(self):
        """Test allocating an entry in a status list."""
        credential = Credential.objects.create(
            holder_did='did:key:test-holder',
            issuer_did='did:web:example.com:issuer:test-uni',
            wallet=self.wallet,
            organization=self.organization,
            issued_by_user=self.user,
            credential_type=self.credential_type,
            credential_jwt='test_jwt',
        )
        
        entry = StatusListService.allocate_entry(credential)
        
        self.assertIsNotNone(entry.id)
        self.assertEqual(entry.credential, credential)
        self.assertEqual(entry.index, 0)
    
    def test_allocate_multiple_entries(self):
        """Test allocating multiple entries."""
        credentials = []
        for i in range(5):
            credential = Credential.objects.create(
                holder_did=f'did:key:test-holder-{i}',
                issuer_did='did:web:example.com:issuer:test-uni',
                wallet=self.wallet,
                organization=self.organization,
                issued_by_user=self.user,
                credential_type=self.credential_type,
                credential_jwt=f'test_jwt_{i}',
            )
            credentials.append(credential)
        
        # Create status list once
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        entries = []
        for credential in credentials:
            entry = StatusListService.allocate_entry(credential, status_list=status_list)
            entries.append(entry)
        
        # Check all entries are in the same status list
        status_list_ids = [entry.status_list.id for entry in entries]
        self.assertEqual(len(set(status_list_ids)), 1)
        
        # Check all entries have different indices
        indices = [entry.index for entry in entries]
        self.assertEqual(len(set(indices)), 5)
    
    def test_revoke_credential(self):
        """Test revoking a credential."""
        credential = Credential.objects.create(
            holder_did='did:key:test-holder',
            issuer_did='did:web:example.com:issuer:test-uni',
            wallet=self.wallet,
            organization=self.organization,
            issued_by_user=self.user,
            credential_type=self.credential_type,
            credential_jwt='test_jwt',
            status=Credential.Status.ACTIVE,
        )
        
        # Allocate entry
        StatusListService.allocate_entry(credential)
        
        # Revoke credential
        event = StatusListService.revoke_credential(
            credential=credential,
            reason='Test revocation',
            performed_by=self.user,
        )
        
        self.assertEqual(event.event_type, RevocationEvent.EventType.REVOKED)
        self.assertEqual(event.reason, 'Test revocation')
        
        # Check credential status updated
        credential.refresh_from_db()
        self.assertEqual(credential.status, Credential.Status.REVOKED)
        
        # Check bit is set
        self.assertTrue(StatusListService.is_revoked(credential))
    
    def test_unrevoke_credential(self):
        """Test unrevoking a credential."""
        credential = Credential.objects.create(
            holder_did='did:key:test-holder',
            issuer_did='did:web:example.com:issuer:test-uni',
            wallet=self.wallet,
            organization=self.organization,
            issued_by_user=self.user,
            credential_type=self.credential_type,
            credential_jwt='test_jwt',
            status=Credential.Status.REVOKED,
        )
        
        # Allocate and revoke
        StatusListService.allocate_entry(credential)
        StatusListService.revoke_credential(
            credential=credential,
            reason='Initial revocation',
            performed_by=self.user,
        )
        
        # Unrevoke
        event = StatusListService.unrevoke_credential(
            credential=credential,
            reason='Mistake',
            performed_by=self.user,
        )
        
        self.assertEqual(event.event_type, RevocationEvent.EventType.UNREVOKED)
        
        # Check credential status updated
        credential.refresh_from_db()
        self.assertEqual(credential.status, Credential.Status.ACTIVE)
        
        # Check bit is cleared
        self.assertFalse(StatusListService.is_revoked(credential))
    
    def test_is_revoked(self):
        """Test checking if credential is revoked."""
        credential = Credential.objects.create(
            holder_did='did:key:test-holder',
            issuer_did='did:web:example.com:issuer:test-uni',
            wallet=self.wallet,
            organization=self.organization,
            issued_by_user=self.user,
            credential_type=self.credential_type,
            credential_jwt='test_jwt',
        )
        
        # Not revoked initially
        self.assertFalse(StatusListService.is_revoked(credential))
        
        # Allocate and revoke
        StatusListService.allocate_entry(credential)
        StatusListService.revoke_credential(
            credential=credential,
            reason='Test',
            performed_by=self.user,
        )
        
        # Now revoked
        self.assertTrue(StatusListService.is_revoked(credential))
    
    def test_publish_status_list(self):
        """Test publishing a status list."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        published_url = 'https://example.com/status-lists/1'
        published = StatusListService.publish_status_list(
            status_list=status_list,
            published_url=published_url,
        )
        
        self.assertEqual(published.published_url, published_url)
        self.assertIsNotNone(published.published_at)
    
    def test_get_active_status_list(self):
        """Test getting active status list."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
            version=1,
        )
        
        retrieved = StatusListService.get_active_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        self.assertEqual(retrieved.id, status_list.id)
    
    def test_get_revocation_status(self):
        """Test getting revocation status."""
        credential = Credential.objects.create(
            holder_did='did:key:test-holder',
            issuer_did='did:web:example.com:issuer:test-uni',
            wallet=self.wallet,
            organization=self.organization,
            issued_by_user=self.user,
            credential_type=self.credential_type,
            credential_jwt='test_jwt',
        )
        
        # Allocate entry
        entry = StatusListService.allocate_entry(credential)
        
        status = StatusListService.get_revocation_status(credential)
        
        self.assertEqual(status['credential_id'], str(credential.id))
        self.assertFalse(status['is_revoked'])
        self.assertEqual(status['status_list_id'], str(entry.status_list.id))
        self.assertEqual(status['status_list_index'], entry.index)
    
    def test_bitstring_operations(self):
        """Test bitstring bit operations."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        # Initially all bits are 0
        self.assertFalse(status_list.is_bit_set(0))
        self.assertFalse(status_list.is_bit_set(100))
        
        # Set a bit
        status_list.set_bit(0, value=True)
        self.assertTrue(status_list.is_bit_set(0))
        self.assertFalse(status_list.is_bit_set(1))
        
        # Clear a bit
        status_list.set_bit(0, value=False)
        self.assertFalse(status_list.is_bit_set(0))
    
    def test_status_list_full_detection(self):
        """Test detecting when status list is full."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        # Initially allocated_count is 0, so it's not full
        self.assertFalse(status_list.is_full())
        
        # Set allocated_count to match length to simulate full list
        status_list.allocated_count = status_list.length
        status_list.save()
        
        # Now it should be full
        self.assertTrue(status_list.is_full())


class StatusListBitOperationsTests(TestCase):
    """Tests for bitstring bit operations."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.user = User.objects.create_user(
            email='issuer@example.com',
            password='testpass123'
        )
        
        self.org_type = OrganizationType.objects.create(
            name='University',
        )
        
        self.organization = Organization.objects.create(
            name='Test University',
            organization_type=self.org_type,
            organization_did='did:web:example.com:org:test-uni',
            public_key='test_public_key',
            private_key_encrypted='test_encrypted_key',
            created_by=self.user,
        )
        
        self.credential_type = CredentialType.objects.create(
            name='University Degree',
            created_by=self.user,
        )
    
    def test_bit_operations_across_bytes(self):
        """Test bit operations across byte boundaries."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        # Set bits at various positions
        test_indices = [0, 7, 8, 15, 16, 100, 1000]
        
        for idx in test_indices:
            status_list.set_bit(idx, value=True)
        
        # Verify all bits are set
        for idx in test_indices:
            self.assertTrue(status_list.is_bit_set(idx))
        
        # Verify other bits are not set
        for idx in [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 17]:
            self.assertFalse(status_list.is_bit_set(idx))
    
    def test_revoked_count_tracking(self):
        """Test tracking revoked count."""
        status_list = StatusListService.create_status_list(
            issuer_did='did:web:example.com:issuer:test-uni',
            credential_type=self.credential_type,
        )
        
        self.assertEqual(status_list.revoked_count, 0)
        
        # Set bits
        status_list.set_bit(0, value=True)
        self.assertEqual(status_list.revoked_count, 1)
        
        status_list.set_bit(1, value=True)
        self.assertEqual(status_list.revoked_count, 2)
        
        # Clear bit
        status_list.set_bit(0, value=False)
        self.assertEqual(status_list.revoked_count, 1)


# Run tests with: python manage.py test tests.test_status_list
