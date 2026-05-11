"""
Verifier Service

Service for managing verifier profiles and operations.
"""

import secrets
from typing import Dict, Any, List
from django.utils import timezone
from verification.models import VerifierProfile, VerifierApiKey
from organizations.models import Organization


class VerifierService:
    """Service for managing verifier profiles."""
    
    @staticmethod
    def get_verifier_profile(organization: Organization) -> Dict[str, Any]:
        """
        Get verifier profile data.
        
        Args:
            organization: The organization
            
        Returns:
            Dictionary with profile data
        """
        try:
            profile = VerifierProfile.objects.get(user__organization=organization)
            return {
                'id': str(profile.id),
                'organization_name': profile.organization_name,
                'verifier_type': profile.verifier_type,
                'purpose': profile.purpose,
                'contact_email': profile.contact_email,
                'contact_phone': profile.contact_phone,
                'total_verifications': profile.total_verifications,
                'is_active': profile.is_active,
                'created_at': profile.created_at,
                'updated_at': profile.updated_at,
            }
        except VerifierProfile.DoesNotExist:
            return None
    
    @staticmethod
    def update_verifier_profile(
        organization: Organization,
        data: Dict[str, Any]
    ) -> VerifierProfile:
        """
        Update verifier profile.
        
        Args:
            organization: The organization
            data: Data to update
            
        Returns:
            Updated VerifierProfile instance
        """
        profile = VerifierProfile.objects.get(user__organization=organization)
        
        for field, value in data.items():
            if hasattr(profile, field):
                setattr(profile, field, value)
        
        profile.save()
        return profile
    
    @staticmethod
    def generate_api_key(
        organization: Organization,
        name: str,
        created_by_user
    ) -> Dict[str, str]:
        """
        Generate an API key for a verifier.
        
        Args:
            organization: The organization
            name: Name for the API key
            created_by_user: User creating the key
            
        Returns:
            Dictionary with key details
        """
        profile = VerifierProfile.objects.get(user__organization=organization)
        
        # Generate a secure random key
        key = f"vk_{secrets.token_urlsafe(32)}"
        
        api_key = VerifierApiKey.objects.create(
            verifier=profile,
            name=name,
            key=key,
            created_by=created_by_user
        )
        
        return {
            'id': str(api_key.id),
            'name': api_key.name,
            'key': api_key.key,
            'created_at': api_key.created_at.isoformat(),
        }
    
    @staticmethod
    def get_api_keys(organization: Organization) -> List[Dict[str, Any]]:
        """
        Get all API keys for a verifier.
        
        Args:
            organization: The organization
            
        Returns:
            List of API key dictionaries
        """
        profile = VerifierProfile.objects.get(user__organization=organization)
        keys = VerifierApiKey.objects.filter(verifier=profile)
        
        return [
            {
                'id': str(key.id),
                'name': key.name,
                'key': key.key[:10] + '...',  # Mask the key
                'is_active': key.is_active,
                'created_at': key.created_at.isoformat(),
                'last_used_at': key.last_used_at.isoformat() if key.last_used_at else None,
            }
            for key in keys
        ]
    
    @staticmethod
    def revoke_api_key(key_id: str) -> None:
        """
        Revoke an API key.
        
        Args:
            key_id: ID of the API key
        """
        api_key = VerifierApiKey.objects.get(id=key_id)
        api_key.is_active = False
        api_key.save()
    
    @staticmethod
    def record_verification(
        organization: Organization,
        success: bool
    ) -> None:
        """
        Record a verification attempt.
        
        Args:
            organization: The organization
            success: Whether the verification was successful
        """
        profile = VerifierProfile.objects.get(user__organization=organization)
        profile.increment_verification_count()
