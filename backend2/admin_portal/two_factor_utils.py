"""
Two-Factor Authentication Utilities

Handles TOTP generation, verification, and backup codes.
"""

import pyotp
import secrets
import hashlib
from django.core.cache import cache
from django.conf import settings


def generate_totp_secret():
    """Generate a new TOTP secret key."""
    return pyotp.random_base32()


def get_totp_uri(secret, email, issuer_name="Fayda Digital Credential Wallet"):
    """Get the TOTP provisioning URI (for QR code)."""
    totp = pyotp.TOTP(secret, issuer=issuer_name, name=email)
    return totp.provisioning_uri(name=email, issuer_name=issuer_name)


def verify_totp_code(secret, code):
    """Verify a TOTP code against the secret."""
    if not secret or not code:
        return False
    
    totp = pyotp.TOTP(secret)
    return totp.verify(code)


def generate_backup_codes(count=10):
    """Generate a list of backup codes."""
    codes = []
    for _ in range(count):
        # Generate 8-character alphanumeric code
        code = secrets.token_urlsafe(6)[:8].upper()
        codes.append(code)
    return codes


def hash_backup_code(code):
    """Hash a backup code for secure storage/comparison."""
    return hashlib.sha256(code.encode()).hexdigest()


def verify_backup_code(backup_codes, provided_code):
    """
    Verify a backup code. Returns (valid: bool, remaining_codes: list).
    Removes used code from the list.
    """
    provided_hash = hash_backup_code(provided_code)
    
    for i, stored_hash in enumerate(backup_codes):
        if stored_hash == provided_hash:
            # Remove used code
            remaining = backup_codes[:i] + backup_codes[i+1:]
            return True, remaining
    
    return False, backup_codes


def cache_challenge(user_id, challenge_data, timeout=300):
    """
    Cache a 2FA challenge for verification.
    Timeout: 5 minutes (300 seconds)
    """
    cache_key = f"2fa_challenge:{user_id}"
    cache.set(cache_key, challenge_data, timeout=timeout)


def get_cached_challenge(user_id):
    """Retrieve cached 2FA challenge."""
    cache_key = f"2fa_challenge:{user_id}"
    return cache.get(cache_key)


def clear_cached_challenge(user_id):
    """Clear cached 2FA challenge."""
    cache_key = f"2fa_challenge:{user_id}"
    cache.delete(cache_key)
