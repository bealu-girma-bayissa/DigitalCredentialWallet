"""
Issuer Profile Service

Handles issuer profile management and approval workflow.
"""

import logging
import uuid
from typing import Dict, Any, Optional
from django.db import transaction
from django.utils import timezone

from organizations.models import Organization
from identity.models import User

logger = logging.getLogger(__name__)


class IssuerProfileService:
    """Service for managing issuer profiles."""
    
    @staticmethod
    def get_issuer_profile(organization: Organization) -> Dict[str, Any]:
        """
        Get issuer profile information.
        
        Args:
            organization: Organization to get profile for
        
        Returns:
            Dictionary with issuer profile data
        """
        return {
            'id': str(organization.id),
            'issuer_id': str(organization.issuer_id) if organization.issuer_id else None,
            'name': organization.name,
            'logo_url': organization.logo_url,
            'seal_url': organization.seal_url,
            'brand_color': organization.brand_color,
            'website_url': organization.website_url,
            'official_email': organization.official_email,
            'official_phone': organization.official_phone,
            'status': organization.issuer_status,
            'approval_date': organization.issuer_approval_date.isoformat() if organization.issuer_approval_date else None,
            'approved_by': str(organization.issuer_approved_by.id) if organization.issuer_approved_by else None,
            'created_at': organization.created_at.isoformat(),
            'updated_at': organization.updated_at.isoformat(),
        }
    
    @staticmethod
    @transaction.atomic
    def update_issuer_profile(
        organization: Organization,
        data: Dict[str, Any]
    ) -> Organization:
        """
        Update issuer profile information.
        
        Args:
            organization: Organization to update
            data: Dictionary with fields to update
        
        Returns:
            Updated Organization instance
        """
        try:
            # Update allowed fields
            if 'logo_url' in data:
                organization.logo_url = data['logo_url']
            
            if 'seal_url' in data:
                organization.seal_url = data['seal_url']
            
            if 'brand_color' in data:
                # Validate hex color
                color = data['brand_color']
                if not color.startswith('#') or len(color) != 7:
                    raise ValueError("Invalid color format. Use hex format like #FF5733")
                organization.brand_color = color
            
            if 'website_url' in data:
                organization.website_url = data['website_url']
            
            if 'official_email' in data:
                organization.official_email = data['official_email']
            
            if 'official_phone' in data:
                organization.official_phone = data['official_phone']
            
            organization.save()
            logger.info(f"Issuer profile updated for '{organization.name}'")
            return organization
            
        except Exception as e:
            logger.error(f"Error updating issuer profile: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def approve_issuer(
        organization: Organization,
        approved_by: User
    ) -> Organization:
        """
        Approve an organization as an issuer.
        
        Generates unique issuer_id and sets status to approved.
        
        Args:
            organization: Organization to approve
            approved_by: Admin user approving the issuer
        
        Returns:
            Updated Organization instance
        """
        try:
            # Generate issuer_id if not already set
            if not organization.issuer_id:
                organization.issuer_id = uuid.uuid4()
            
            organization.issuer_status = 'approved'
            organization.issuer_approval_date = timezone.now()
            organization.issuer_approved_by = approved_by
            organization.save()
            
            logger.info(
                f"Issuer '{organization.name}' approved by {approved_by.email}. "
                f"Issuer ID: {organization.issuer_id}"
            )
            return organization
            
        except Exception as e:
            logger.error(f"Error approving issuer: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def revoke_issuer(
        organization: Organization,
        reason: Optional[str] = None
    ) -> Organization:
        """
        Revoke issuer status for an organization.
        
        Args:
            organization: Organization to revoke
            reason: Optional reason for revocation
        
        Returns:
            Updated Organization instance
        """
        try:
            organization.issuer_status = 'revoked'
            organization.save()
            
            logger.info(
                f"Issuer '{organization.name}' revoked. Reason: {reason or 'Not specified'}"
            )
            return organization
            
        except Exception as e:
            logger.error(f"Error revoking issuer: {str(e)}")
            raise
    
    @staticmethod
    def get_issuer_stats(organization: Organization) -> Dict[str, Any]:
        """
        Get issuer statistics.
        
        Args:
            organization: Organization to get stats for
        
        Returns:
            Dictionary with issuer statistics
        """
        from credentials.models import Credential
        
        total = Credential.objects.filter(organization=organization).count()
        active = Credential.objects.filter(
            organization=organization,
            status=Credential.Status.ACTIVE
        ).count()
        revoked = Credential.objects.filter(
            organization=organization,
            status=Credential.Status.REVOKED
        ).count()
        expired = Credential.objects.filter(
            organization=organization,
            status=Credential.Status.EXPIRED
        ).count()
        
        return {
            'total_issued': total,
            'active': active,
            'revoked': revoked,
            'expired': expired,
        }
