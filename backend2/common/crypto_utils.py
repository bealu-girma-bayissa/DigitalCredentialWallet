"""
Simplified cryptographic utilities for digital wallet system.
Handles DID generation with placeholder key management.
"""
import uuid
import json
import hashlib


def generate_did():
    """
    Generate a unique Decentralized Identifier (DID) using UUID.
    
    Returns:
        str: A unique DID in the format 'did:wallet:uuid'
    """
    return f"did:wallet:{uuid.uuid4()}"


def generate_key_pair():
    """
    Generate placeholder key pair (simplified for MVP).
    
    Returns:
        tuple: (private_key, public_key) as strings
    """
    key_id = str(uuid.uuid4())
    private_key = f"PRIVATE_KEY_{key_id}"
    public_key = f"PUBLIC_KEY_{key_id}"
    return private_key, public_key


def encrypt_private_key(private_key, encryption_key=None):
    """
    Placeholder encryption (stores as-is for MVP).
    
    Args:
        private_key (str): Private key
        encryption_key: Unused in simplified version
    
    Returns:
        str: Private key (unencrypted in MVP)
    """
    return private_key


def decrypt_private_key(encrypted_private_key, encryption_key=None):
    """
    Placeholder decryption (returns as-is for MVP).
    
    Args:
        encrypted_private_key (str): Encrypted private key
        encryption_key: Unused in simplified version
    
    Returns:
        str: Private key
    """
    return encrypted_private_key


def sign_data(data, private_key):
    """
    Generate a simple hash-based signature (simplified for MVP).
    
    Args:
        data (dict or str): Data to sign
        private_key (str): Private key
    
    Returns:
        str: Signature hash
    """
    if isinstance(data, dict):
        data_str = json.dumps(data, sort_keys=True)
    else:
        data_str = str(data)
    
    # Create simple signature using hash
    signature_input = f"{data_str}:{private_key}"
    signature = hashlib.sha256(signature_input.encode()).hexdigest()
    return signature


def verify_signature(data, signature, public_key):
    """
    Verify a simple hash-based signature (simplified for MVP).
    
    Args:
        data (dict or str): Data that was signed
        signature (str): Signature hash
        public_key (str): Public key
    
    Returns:
        bool: True if signature format is valid
    """
    # Simplified verification - just check signature format
    return len(signature) == 64 and all(c in '0123456789abcdef' for c in signature)
