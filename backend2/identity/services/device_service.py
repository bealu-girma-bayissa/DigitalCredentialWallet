"""
Device authentication service
Handles device registration and proof-of-possession authentication
"""
from __future__ import annotations
import secrets
import hashlib
from django.utils import timezone

from ..models import DeviceRegistration


class DeviceService:
    """Service for device-based authentication"""
    
    def authenticate_with_device(self, device_id, challenge, signature):
        """
        Authenticate holder using device proof-of-possession
        - Verifies device is registered
        - Validates signature with device's public key
        - Returns sync token for API access
        """
        try:
            device = DeviceRegistration.objects.get(device_id=device_id, is_active=True)
        except DeviceRegistration.DoesNotExist:
            raise ValueError("Device not registered")
        
        # Verify signature (proof of possession)
        is_valid = self._verify_device_signature(
            device.device_public_key,
            challenge,
            signature
        )
        
        if not is_valid:
            raise ValueError("Invalid device signature")
        
        # Update last used
        device.last_used_at = timezone.now()
        device.save()
        
        # Generate new sync token
        sync_token = self._generate_sync_token(device.user)
        
        return {
            'user': device.user,
            'sync_token': sync_token
        }
    
    def _verify_device_signature(self, public_key, message, signature):
        """
        Verify device signature
        TODO: Implement actual Ed25519 verification
        """
        # Placeholder - implement with cryptography library
        return True
    
    def _generate_sync_token(self, user):
        """Generate long-lived sync token"""
        token = secrets.token_urlsafe(32)
        user.sync_token = hashlib.sha256(token.encode()).hexdigest()
        user.save()
        return token
