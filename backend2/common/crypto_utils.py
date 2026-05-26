"""
Real Cryptography Utilities for Digital Wallet System.

Implements production-grade Ed25519 key generation, encryption, and signing.
Replaces all placeholder cryptography with real implementations.

Security Considerations:
- All private keys are encrypted at rest using Django's Fernet encryption
- Key generation uses cryptographically secure random (os.urandom)
- All operations are logged for audit trail
- No private key material is ever logged or exposed in error messages
"""

import os
import json
import base64
import binascii
import logging
from typing import Tuple, Optional, Dict, Any, Union
from dataclasses import dataclass
from datetime import datetime

from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.primitives.asymmetric import ed25519
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.backends import default_backend
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

logger = logging.getLogger(__name__)


@dataclass
class KeyPair:
    """Represents a cryptographic keypair."""
    
    public_key_pem: str
    private_key_pem: str
    algorithm: str = "Ed25519"
    created_at: datetime = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.utcnow()


class CryptoError(Exception):
    """Base exception for cryptographic operations."""
    pass


class KeyGenerationError(CryptoError):
    """Raised when key generation fails."""
    pass


class KeyEncryptionError(CryptoError):
    """Raised when key encryption/decryption fails."""
    pass


class SignatureError(CryptoError):
    """Raised when signing or verification fails."""
    pass


class KeyGenerationService:
    """
    Generates Ed25519 keypairs for issuers and holders.
    
    All keys are generated using cryptographically secure random number generation.
    Private keys are never stored unencrypted.
    """
    
    ALGORITHM = "Ed25519"
    KEY_SIZE = 32  # Ed25519 uses 32-byte keys
    
    @staticmethod
    def generate_ed25519_keypair() -> KeyPair:
        """
        Generate an Ed25519 keypair.
        
        Returns:
            KeyPair: Contains public and private keys in PEM format
            
        Raises:
            KeyGenerationError: If key generation fails
            
        Preconditions:
            - None
            
        Postconditions:
            - Returns valid Ed25519 keypair
            - Keys are in PEM format
            - Public key is 32 bytes
            - Private key is 64 bytes (seed + public key)
        """
        try:
            # Generate Ed25519 private key using cryptographically secure random
            private_key = ed25519.Ed25519PrivateKey.generate()
            
            # Serialize private key to PEM format
            private_key_pem = private_key.private_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PrivateFormat.PKCS8,
                encryption_algorithm=serialization.NoEncryption()
            ).decode('utf-8')
            
            # Extract and serialize public key to PEM format
            public_key = private_key.public_key()
            public_key_pem = public_key.public_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PublicFormat.SubjectPublicKeyInfo
            ).decode('utf-8')
            
            logger.debug("Generated Ed25519 keypair successfully")
            
            return KeyPair(
                public_key_pem=public_key_pem,
                private_key_pem=private_key_pem,
                algorithm=KeyGenerationService.ALGORITHM
            )
            
        except Exception as e:
            logger.error(f"Failed to generate Ed25519 keypair: {str(e)}")
            raise KeyGenerationError(f"Failed to generate Ed25519 keypair: {str(e)}")
    
    @staticmethod
    def generate_issuer_keypair() -> KeyPair:
        """
        Generate a keypair for an issuer organization.
        
        Returns:
            KeyPair: Keypair for issuer signing
            
        Raises:
            KeyGenerationError: If key generation fails
        """
        try:
            keypair = KeyGenerationService.generate_ed25519_keypair()
            logger.info("Generated issuer keypair")
            return keypair
        except Exception as e:
            logger.error(f"Failed to generate issuer keypair: {str(e)}")
            raise
    
    @staticmethod
    def generate_holder_keypair() -> KeyPair:
        """
        Generate a keypair for a holder wallet.
        
        Returns:
            KeyPair: Keypair for holder presentations
            
        Raises:
            KeyGenerationError: If key generation fails
        """
        try:
            keypair = KeyGenerationService.generate_ed25519_keypair()
            logger.info("Generated holder keypair")
            return keypair
        except Exception as e:
            logger.error(f"Failed to generate holder keypair: {str(e)}")
            raise
    
    @staticmethod
    def generate_recovery_seed() -> bytes:
        """
        Generate a recovery seed for wallet backup.
        
        Returns:
            bytes: 32 bytes of cryptographically secure random data
            
        Preconditions:
            - None
            
        Postconditions:
            - Returns 32 bytes of random data
            - Can be converted to BIP-39 mnemonic
            - Can be used to derive keypair deterministically
        """
        try:
            seed = os.urandom(32)
            logger.debug("Generated recovery seed")
            return seed
        except Exception as e:
            logger.error(f"Failed to generate recovery seed: {str(e)}")
            raise KeyGenerationError(f"Failed to generate recovery seed: {str(e)}")
    
    @staticmethod
    def derive_keypair_from_seed(seed: bytes, index: int = 0) -> KeyPair:
        """
        Derive a keypair from a seed (for recovery).
        
        Args:
            seed: 32-byte seed
            index: Derivation index (default 0)
            
        Returns:
            KeyPair: Derived keypair
            
        Raises:
            KeyGenerationError: If derivation fails
            
        Preconditions:
            - seed is 32 bytes
            - index is non-negative integer
            
        Postconditions:
            - Returns deterministic keypair
            - Same seed + index always produces same keypair
        """
        try:
            if len(seed) != 32:
                raise ValueError("Seed must be 32 bytes")
            
            # Use seed as Ed25519 private key directly
            # This is deterministic: same seed always produces same key
            private_key = ed25519.Ed25519PrivateKey.from_private_bytes(seed)
            
            # Serialize to PEM format
            private_key_pem = private_key.private_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PrivateFormat.PKCS8,
                encryption_algorithm=serialization.NoEncryption()
            ).decode('utf-8')
            
            public_key = private_key.public_key()
            public_key_pem = public_key.public_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PublicFormat.SubjectPublicKeyInfo
            ).decode('utf-8')
            
            logger.debug(f"Derived keypair from seed at index {index}")
            
            return KeyPair(
                public_key_pem=public_key_pem,
                private_key_pem=private_key_pem,
                algorithm=KeyGenerationService.ALGORITHM
            )
            
        except Exception as e:
            logger.error(f"Failed to derive keypair from seed: {str(e)}")
            raise KeyGenerationError(f"Failed to derive keypair from seed: {str(e)}")


class KeyStorageService:
    """
    Manages secure storage of private keys with encryption at rest.
    
    Private keys are encrypted using Django's Fernet encryption before storage.
    All key operations are logged for audit trail.
    """
    
    @staticmethod
    def _get_encryption_key() -> bytes:
        """
        Derive a Fernet-compatible encryption key from Django SECRET_KEY using HKDF.
        
        This avoids using the SECRET_KEY directly as an encryption key,
        providing proper key separation. If ENCRYPTION_KEY is set in
        settings, it is used directly instead.
        
        Returns:
            bytes: 32-byte encryption key
            
        Raises:
            ImproperlyConfigured: If SECRET_KEY is not configured
        """
        encryption_key = getattr(settings, "ENCRYPTION_KEY", None)
        if encryption_key:
            if isinstance(encryption_key, str):
                return encryption_key.encode("utf-8")
            return encryption_key

        secret_key = settings.SECRET_KEY
        if not secret_key:
            raise ImproperlyConfigured("Django SECRET_KEY must be configured")
        
        secret_bytes = secret_key.encode("utf-8") if isinstance(secret_key, str) else secret_key
        hkdf = HKDF(
            algorithm=hashes.SHA256(),
            length=32,
            salt=None,
            info=b"digital-wallet-encryption-key",
            backend=default_backend(),
        )
        return hkdf.derive(secret_bytes)
    
    @staticmethod
    def encrypt_private_key(private_key_pem: str) -> bytes:
        """
        Encrypt a private key using Django's encryption.
        
        Args:
            private_key_pem: Private key in PEM format
            
        Returns:
            str: Encrypted private key as string
            
        Raises:
            KeyEncryptionError: If encryption fails
            
        Preconditions:
            - private_key_pem is valid PEM-formatted key
            - Django SECRET_KEY is configured
            
        Postconditions:
            - Returns encrypted key material
            - Encrypted key cannot be read without decryption
        """
        try:
            from cryptography.fernet import Fernet
            
            encryption_key = KeyStorageService._get_encryption_key()
            
            # Fernet requires base64-encoded 32-byte key
            import base64
            fernet_key = base64.urlsafe_b64encode(encryption_key)
            cipher = Fernet(fernet_key)
            
            # Encrypt the private key
            encrypted = cipher.encrypt(private_key_pem.encode('utf-8'))
            
            logger.debug("Encrypted private key successfully")
            return encrypted.decode('utf-8')
            
        except Exception as e:
            logger.error(f"Failed to encrypt private key: {str(e)}")
            raise KeyEncryptionError(f"Failed to encrypt private key: {str(e)}")
    
    @staticmethod
    def decrypt_private_key(encrypted_key: bytes) -> str:
        """
        Decrypt a stored private key.
        
        Args:
            encrypted_key: Encrypted private key bytes or string
            
        Returns:
            str: Decrypted private key in PEM format
            
        Raises:
            KeyEncryptionError: If decryption fails
            
        Preconditions:
            - encrypted_key is valid encrypted data
            - Django SECRET_KEY is configured
            
        Postconditions:
            - Returns decrypted private key in PEM format
            - Decryption fails gracefully if key is corrupted
        """
        try:
            from cryptography.fernet import Fernet, InvalidToken
            
            encryption_key = KeyStorageService._get_encryption_key()
            
            # Fernet requires base64-encoded 32-byte key
            import base64
            fernet_key = base64.urlsafe_b64encode(encryption_key)
            cipher = Fernet(fernet_key)
            
            # Handle various formats encrypted_key might be in
            if isinstance(encrypted_key, str):
                if encrypted_key.startswith("b'") and encrypted_key.endswith("'"):
                    # Handle legacy string representation of bytes
                    encrypted_key = encrypted_key[2:-1].encode('utf-8')
                else:
                    encrypted_key = encrypted_key.encode('utf-8')
            elif isinstance(encrypted_key, bytes):
                pass
            else:
                raise ValueError("Encrypted key must be string or bytes")

            # Decrypt the private key
            decrypted = cipher.decrypt(encrypted_key)
            
            logger.debug("Decrypted private key successfully")
            return decrypted.decode('utf-8')
            
        except Exception as e:
            logger.error(f"Failed to decrypt private key: {str(e)}")
            raise KeyEncryptionError(f"Failed to decrypt private key: {str(e)}")


class SignatureService:
    """
    Creates and verifies Ed25519 signatures.
    
    Handles credential signing at issuance and presentation signing at verification.
    All signature operations are logged for audit trail.
    """
    
    @staticmethod
    def _decode_signature(signature: str) -> bytes:
        """Decode a signature provided as hex or base64."""
        try:
            return bytes.fromhex(signature)
        except ValueError:
            try:
                return base64.b64decode(signature)
            except (ValueError, binascii.Error) as exc:
                raise SignatureError("Signature must be valid hex or base64") from exc

    @staticmethod
    def _load_public_key(public_key_value: str):
        """Load an Ed25519 public key from PEM or raw base64 bytes."""
        try:
            if "BEGIN PUBLIC KEY" in public_key_value:
                return serialization.load_pem_public_key(
                    public_key_value.encode('utf-8'),
                    backend=default_backend()
                )

            public_key_bytes = base64.b64decode(public_key_value)
            return ed25519.Ed25519PublicKey.from_public_bytes(public_key_bytes)
        except (ValueError, binascii.Error) as exc:
            logger.error(f"Failed to load public key: {str(exc)}")
            raise SignatureError("Invalid Ed25519 public key") from exc

    @staticmethod
    def sign_data(data: Dict[str, Any], private_key_pem: str) -> str:
        """
        Sign data using Ed25519 private key.
        
        Args:
            data: Data to sign (will be JSON-serialized)
            private_key_pem: Private key in PEM format
            
        Returns:
            str: Signature as hex string
            
        Raises:
            SignatureError: If signing fails
            
        Preconditions:
            - data is JSON-serializable dict
            - private_key_pem is valid Ed25519 private key in PEM format
            
        Postconditions:
            - Returns valid Ed25519 signature
            - Signature is deterministic for same data and key
        """
        try:
            # Serialize data to JSON (canonical form)
            data_json = json.dumps(data, sort_keys=True, separators=(',', ':'))
            data_bytes = data_json.encode('utf-8')
            
            # Load private key from PEM
            private_key = serialization.load_pem_private_key(
                private_key_pem.encode('utf-8'),
                password=None,
                backend=default_backend()
            )
            
            # Sign the data
            signature_bytes = private_key.sign(data_bytes)
            
            # Convert to hex string
            signature_hex = signature_bytes.hex()
            
            logger.debug(f"Signed data successfully (signature length: {len(signature_hex)})")
            return signature_hex
            
        except Exception as e:
            logger.error(f"Failed to sign data: {str(e)}")
            raise SignatureError(f"Failed to sign data: {str(e)}")
    
    @staticmethod
    def verify_signature(data: Dict[str, Any], signature_hex: str, public_key_pem: str) -> bool:
        """
        Verify an Ed25519 signature.
        
        Args:
            data: Data that was signed (will be JSON-serialized)
            signature_hex: Signature as hex string
            public_key_pem: Public key in PEM format
            
        Returns:
            bool: True if signature is valid, False otherwise
            
        Raises:
            SignatureError: If verification fails
            
        Preconditions:
            - data is JSON-serializable dict
            - signature_hex is valid hex string
            - public_key_pem is valid Ed25519 public key in PEM format
            
        Postconditions:
            - Returns True if signature is valid
            - Returns False if signature is invalid
            - Raises exception if format is invalid
        """
        try:
            # Serialize data to JSON (canonical form - must match signing)
            data_json = json.dumps(data, sort_keys=True, separators=(',', ':'))
            data_bytes = data_json.encode('utf-8')
            
            # Convert signature from hex to bytes
            signature_bytes = SignatureService._decode_signature(signature_hex)
            public_key = SignatureService._load_public_key(public_key_pem)
            
            # Verify the signature
            try:
                public_key.verify(signature_bytes, data_bytes)
                logger.debug("Signature verified successfully")
                return True
            except Exception:
                logger.debug("Signature verification failed")
                return False
                
        except Exception as e:
            logger.error(f"Failed to verify signature: {str(e)}")
            raise SignatureError(f"Failed to verify signature: {str(e)}")
    
    @staticmethod
    def sign_bytes(data_bytes: bytes, private_key_pem: str) -> str:
        """
        Sign raw bytes using Ed25519 private key.
        
        Args:
            data_bytes: Raw bytes to sign
            private_key_pem: Private key in PEM format
            
        Returns:
            str: Signature as hex string
            
        Raises:
            SignatureError: If signing fails
        """
        try:
            # Load private key from PEM
            private_key = serialization.load_pem_private_key(
                private_key_pem.encode('utf-8'),
                password=None,
                backend=default_backend()
            )
            
            # Sign the data
            signature_bytes = private_key.sign(data_bytes)
            
            # Convert to hex string
            signature_hex = signature_bytes.hex()
            
            logger.debug(f"Signed bytes successfully (signature length: {len(signature_hex)})")
            return signature_hex
            
        except Exception as e:
            logger.error(f"Failed to sign bytes: {str(e)}")
            raise SignatureError(f"Failed to sign bytes: {str(e)}")
    
    @staticmethod
    def verify_bytes(data_bytes: bytes, signature_hex: str, public_key_pem: str) -> bool:
        """
        Verify an Ed25519 signature on raw bytes.
        
        Args:
            data_bytes: Raw bytes that were signed
            signature_hex: Signature as hex string
            public_key_pem: Public key in PEM format
            
        Returns:
            bool: True if signature is valid, False otherwise
            
        Raises:
            SignatureError: If verification fails
        """
        try:
            # Convert signature from hex to bytes
            signature_bytes = SignatureService._decode_signature(signature_hex)
            public_key = SignatureService._load_public_key(public_key_pem)
            
            # Verify the signature
            try:
                public_key.verify(signature_bytes, data_bytes)
                logger.debug("Bytes signature verified successfully")
                return True
            except Exception:
                logger.debug("Bytes signature verification failed")
                return False
                
        except Exception as e:
            logger.error(f"Failed to verify bytes signature: {str(e)}")
            raise SignatureError(f"Failed to verify bytes signature: {str(e)}")

    @staticmethod
    def verify_detached_message(
        message: Union[str, bytes],
        signature: str,
        public_key: str
    ) -> bool:
        """Verify a detached Ed25519 signature over a UTF-8 message or bytes."""
        data_bytes = message if isinstance(message, bytes) else message.encode('utf-8')
        return SignatureService.verify_bytes(data_bytes, signature, public_key)


# ============================================================================
# LEGACY COMPATIBILITY FUNCTIONS
# These functions provide backward compatibility with existing code
# ============================================================================

def generate_did(
    user_id: str = None,
    org_id: str = None,
    public_key_pem: str = None,
) -> str:
    """
    Generate a DID string.

    For holders, pass ``public_key_pem`` to produce a W3C-compliant ``did:key``.
    For issuers, ``org_id`` yields a ``did:web`` placeholder (override at org setup).
    """
    from common.did_key import generate_did_key_from_public_key_pem

    if public_key_pem:
        return generate_did_key_from_public_key_pem(public_key_pem)
    if org_id:
        return f"did:web:example.com:issuer:{org_id}"
    if user_id:
        raise ValueError(
            "Holder did:key requires public_key_pem; generate a keypair first."
        )
    raise ValueError("Either user_id, org_id, or public_key_pem must be provided")


def generate_key_pair() -> Tuple[str, str]:
    """
    Legacy function: Generate a keypair.
    
    This is a compatibility wrapper. Use KeyGenerationService instead.
    
    Returns:
        Tuple[str, str]: (private_key_pem, public_key_pem)
    """
    keypair = KeyGenerationService.generate_ed25519_keypair()
    return keypair.private_key_pem, keypair.public_key_pem


def encrypt_private_key(private_key_pem: str) -> str:
    """
    Legacy function: Encrypt a private key.
    
    This is a compatibility wrapper. Use KeyStorageService instead.
    
    Args:
        private_key_pem: Private key in PEM format
        
    Returns:
        str: Encrypted private key
    """
    return KeyStorageService.encrypt_private_key(private_key_pem)


def decrypt_private_key(encrypted_key: bytes) -> str:
    """
    Legacy function: Decrypt a private key.
    
    This is a compatibility wrapper. Use KeyStorageService instead.
    
    Args:
        encrypted_key: Encrypted private key bytes
        
    Returns:
        str: Decrypted private key in PEM format
    """
    return KeyStorageService.decrypt_private_key(encrypted_key)


def sign_data(data: Dict[str, Any], private_key_pem: str) -> str:
    """
    Legacy function: Sign data.
    
    This is a compatibility wrapper. Use SignatureService instead.
    
    Args:
        data: Data to sign
        private_key_pem: Private key in PEM format
        
    Returns:
        str: Signature as hex string
    """
    return SignatureService.sign_data(data, private_key_pem)


def verify_signature(data: Dict[str, Any], signature_hex: str, public_key_pem: str) -> bool:
    """
    Legacy function: Verify an Ed25519 signature.

    This is a compatibility wrapper. Use SignatureService instead.

    Args:
        data: Data that was signed (will be JSON-serialized)
        signature_hex: Signature as hex string
        public_key_pem: Public key in PEM format

    Returns:
        bool: True if signature is valid, False otherwise
    """
    return SignatureService.verify_signature(data, signature_hex, public_key_pem)
