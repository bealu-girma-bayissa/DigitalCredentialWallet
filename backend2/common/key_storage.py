"""
Key Storage Service for managing encrypted private keys.

Provides secure storage, retrieval, rotation, and deletion of private keys.
All operations are logged for audit trail.
"""

import logging
from typing import Optional, List
from django.contrib.auth import get_user_model
from django.db import transaction

from .crypto_utils import KeyStorageService as CryptoKeyStorageService
from .crypto_utils import KeyEncryptionError
from .models import StoredKey
from organizations.models import Organization

User = get_user_model()
logger = logging.getLogger(__name__)


class KeyStorageManager:
    """
    High-level key storage management.
    
    Handles storing, retrieving, rotating, and deleting keys with database persistence.
    """
    
    @staticmethod
    @transaction.atomic
    def store_private_key(
        key_id: str,
        private_key_pem: str,
        owner: User | Organization,
        key_type: str = "Ed25519",
        purpose: str = "signing",
        metadata: dict = None,
        created_by: User = None
    ) -> StoredKey:
        """
        Store a private key securely.
        
        Args:
            key_id: Unique identifier for the key
            private_key_pem: Private key in PEM format
            owner: User or Organization that owns the key
            key_type: Type of key (Ed25519, secp256k1, RSA)
            purpose: Purpose of key (signing, encryption, authentication)
            metadata: Optional metadata dict
            created_by: User who created the key
            
        Returns:
            StoredKey: Stored key instance
            
        Raises:
            KeyEncryptionError: If encryption fails
            ValueError: If parameters are invalid
            
        Preconditions:
            - key_id is unique
            - private_key_pem is valid PEM-formatted key
            - owner is User or Organization
            - key_type is supported
            - purpose is valid
            
        Postconditions:
            - Private key is encrypted and stored
            - StoredKey record is created
            - Key is marked as active
            - Creation is logged
        """
        try:
            # Validate owner
            if isinstance(owner, User):
                owner_user = owner
                owner_organization = None
            elif isinstance(owner, Organization):
                owner_user = None
                owner_organization = owner
            else:
                raise ValueError("Owner must be User or Organization")
            
            # Encrypt the private key
            encrypted_key = CryptoKeyStorageService.encrypt_private_key(private_key_pem)
            
            # Extract public key from private key for storage
            from cryptography.hazmat.primitives import serialization
            from cryptography.hazmat.backends import default_backend
            
            private_key_obj = serialization.load_pem_private_key(
                private_key_pem.encode('utf-8'),
                password=None,
                backend=default_backend()
            )
            public_key = private_key_obj.public_key()
            public_key_pem = public_key.public_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PublicFormat.SubjectPublicKeyInfo
            ).decode('utf-8')
            
            # Create StoredKey record
            stored_key = StoredKey.objects.create(
                key_id=key_id,
                key_type=key_type,
                owner_user=owner_user,
                owner_organization=owner_organization,
                encrypted_private_key=encrypted_key,
                public_key=public_key_pem,
                purpose=purpose,
                metadata=metadata or {},
                created_by=created_by,
                is_active=True
            )
            
            logger.info(f"Stored private key {key_id} for {owner}")
            return stored_key
            
        except Exception as e:
            logger.error(f"Failed to store private key {key_id}: {str(e)}")
            raise
    
    @staticmethod
    def retrieve_private_key(
        key_id: str,
        owner: User | Organization = None
    ) -> Optional[str]:
        """
        Retrieve a stored private key.
        
        Args:
            key_id: Key identifier
            owner: Optional owner for access control
            
        Returns:
            str: Decrypted private key in PEM format, or None if not found
            
        Raises:
            KeyEncryptionError: If decryption fails
            
        Preconditions:
            - key_id is valid
            - owner is User or Organization (optional)
            
        Postconditions:
            - Returns decrypted private key
            - Returns None if key not found or access denied
            - Retrieval is logged
        """
        try:
            # Query for the key
            try:
                stored_key = StoredKey.objects.get(key_id=key_id)
            except StoredKey.DoesNotExist:
                logger.warning(f"Key {key_id} not found")
                return None
            
            # Check access control if owner specified
            if owner:
                if isinstance(owner, User):
                    if stored_key.owner_user != owner:
                        logger.warning(f"Access denied for key {key_id}")
                        return None
                elif isinstance(owner, Organization):
                    if stored_key.owner_organization != owner:
                        logger.warning(f"Access denied for key {key_id}")
                        return None
            
            # Decrypt the private key
            private_key_pem = CryptoKeyStorageService.decrypt_private_key(
                stored_key.encrypted_private_key
            )
            
            logger.info(f"Retrieved private key {key_id}")
            return private_key_pem
            
        except Exception as e:
            logger.error(f"Failed to retrieve private key {key_id}: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def delete_private_key(
        key_id: str,
        owner: User | Organization = None
    ) -> bool:
        """
        Delete a stored private key.
        
        Args:
            key_id: Key identifier
            owner: Optional owner for access control
            
        Returns:
            bool: True if deleted, False if not found
            
        Preconditions:
            - key_id is valid
            - owner is User or Organization (optional)
            
        Postconditions:
            - Private key is securely deleted
            - StoredKey record is deleted
            - Deletion is logged
        """
        try:
            # Query for the key
            try:
                stored_key = StoredKey.objects.get(key_id=key_id)
            except StoredKey.DoesNotExist:
                logger.warning(f"Key {key_id} not found for deletion")
                return False
            
            # Check access control if owner specified
            if owner:
                if isinstance(owner, User):
                    if stored_key.owner_user != owner:
                        logger.warning(f"Access denied for key deletion {key_id}")
                        return False
                elif isinstance(owner, Organization):
                    if stored_key.owner_organization != owner:
                        logger.warning(f"Access denied for key deletion {key_id}")
                        return False
            
            # Delete the key
            stored_key.delete()
            
            logger.info(f"Deleted private key {key_id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to delete private key {key_id}: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def rotate_private_key(
        old_key_id: str,
        new_key_id: str,
        new_private_key_pem: str,
        owner: User | Organization
    ) -> tuple[StoredKey, StoredKey]:
        """
        Rotate a private key.
        
        Args:
            old_key_id: Current key identifier
            new_key_id: New key identifier
            new_private_key_pem: New private key in PEM format
            owner: Owner of the keys
            
        Returns:
            tuple: (old_stored_key, new_stored_key)
            
        Raises:
            KeyEncryptionError: If encryption fails
            
        Preconditions:
            - old_key_id exists
            - new_key_id is unique
            - new_private_key_pem is valid
            - owner is User or Organization
            
        Postconditions:
            - Old key is marked as inactive
            - New key is stored and marked as active
            - Rotation is logged
        """
        try:
            # Get the old key
            try:
                old_stored_key = StoredKey.objects.get(key_id=old_key_id)
            except StoredKey.DoesNotExist:
                raise ValueError(f"Old key {old_key_id} not found")
            
            # Check ownership
            if isinstance(owner, User):
                if old_stored_key.owner_user != owner:
                    raise ValueError("Access denied for key rotation")
            elif isinstance(owner, Organization):
                if old_stored_key.owner_organization != owner:
                    raise ValueError("Access denied for key rotation")
            
            # Mark old key as inactive
            old_stored_key.is_active = False
            old_stored_key.rotated_at = __import__('django.utils.timezone', fromlist=['now']).now()
            old_stored_key.save()
            
            # Store new key
            new_stored_key = KeyStorageManager.store_private_key(
                key_id=new_key_id,
                private_key_pem=new_private_key_pem,
                owner=owner,
                key_type=old_stored_key.key_type,
                purpose=old_stored_key.purpose,
                metadata=old_stored_key.metadata
            )
            
            logger.info(f"Rotated key from {old_key_id} to {new_key_id}")
            return old_stored_key, new_stored_key
            
        except Exception as e:
            logger.error(f"Failed to rotate key {old_key_id}: {str(e)}")
            raise
    
    @staticmethod
    def list_keys_for_owner(
        owner: User | Organization,
        include_inactive: bool = False
    ) -> List[StoredKey]:
        """
        List all keys owned by a user or organization.
        
        Args:
            owner: User or Organization
            include_inactive: Include inactive keys
            
        Returns:
            List[StoredKey]: List of stored keys
            
        Preconditions:
            - owner is valid User or Organization
            - include_inactive is boolean
            
        Postconditions:
            - Returns list of StoredKey instances
            - Excludes inactive keys unless include_inactive=True
            - Does not return private key material
        """
        try:
            if isinstance(owner, User):
                query = StoredKey.objects.filter(owner_user=owner)
            elif isinstance(owner, Organization):
                query = StoredKey.objects.filter(owner_organization=owner)
            else:
                raise ValueError("Owner must be User or Organization")
            
            if not include_inactive:
                query = query.filter(is_active=True)
            
            return list(query.order_by("-created_at"))
            
        except Exception as e:
            logger.error(f"Failed to list keys for owner: {str(e)}")
            raise
    
    @staticmethod
    def get_active_key(owner: User | Organization) -> Optional[StoredKey]:
        """
        Get the currently active key for an owner.
        
        Args:
            owner: User or Organization
            
        Returns:
            StoredKey: Active key, or None if no active key exists
            
        Preconditions:
            - owner is valid User or Organization
            
        Postconditions:
            - Returns active StoredKey instance
            - Returns None if no active key exists
        """
        try:
            if isinstance(owner, User):
                return StoredKey.objects.filter(
                    owner_user=owner,
                    is_active=True
                ).first()
            elif isinstance(owner, Organization):
                return StoredKey.objects.filter(
                    owner_organization=owner,
                    is_active=True
                ).first()
            else:
                raise ValueError("Owner must be User or Organization")
                
        except Exception as e:
            logger.error(f"Failed to get active key for owner: {str(e)}")
            raise
