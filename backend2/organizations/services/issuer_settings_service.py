"""
Issuer Settings Service

Handles issuer-specific settings, preferences, and security configurations.
"""

import logging
from typing import Dict, Any, Optional
from django.db import transaction
from django.utils import timezone

from organizations.models import Organization
from identity.models import User

logger = logging.getLogger(__name__)


class IssuerSettingsService:
    """Service for managing issuer settings and preferences."""
    
    @staticmethod
    def get_issuer_settings(organization: Organization) -> Dict[str, Any]:
        """
        Get all issuer settings.
        
        Args:
            organization: Organization to get settings for
        
        Returns:
            Dictionary with issuer settings
        """
        return {
            'profile': {
                'name': organization.name,
                'logo_url': organization.logo_url,
                'seal_url': organization.seal_url,
                'brand_color': organization.brand_color,
                'website_url': organization.website_url,
                'official_email': organization.official_email,
                'official_phone': organization.official_phone,
            },
            'branding': {
                'logo_url': organization.logo_url,
                'seal_url': organization.seal_url,
                'brand_color': organization.brand_color,
            },
            'status': {
                'issuer_status': organization.issuer_status,
                'is_active': organization.is_active,
                'approval_date': organization.issuer_approval_date.isoformat() if organization.issuer_approval_date else None,
            },
            'contact': {
                'email': organization.official_email,
                'phone': organization.official_phone,
                'website': organization.website_url,
            },
        }
    
    @staticmethod
    @transaction.atomic
    def update_branding(
        organization: Organization,
        data: Dict[str, Any]
    ) -> Organization:
        """
        Update issuer branding settings.
        
        Args:
            organization: Organization to update
            data: Dictionary with branding fields
        
        Returns:
            Updated Organization instance
        """
        try:
            if 'logo_url' in data:
                organization.logo_url = data['logo_url']
            
            if 'seal_url' in data:
                organization.seal_url = data['seal_url']
            
            if 'brand_color' in data:
                color = data['brand_color']
                # Validate hex color format
                if not isinstance(color, str) or not color.startswith('#') or len(color) != 7:
                    raise ValueError("Invalid color format. Use hex format like #FF5733")
                organization.brand_color = color
            
            organization.save()
            logger.info(f"Branding updated for issuer '{organization.name}'")
            return organization
            
        except Exception as e:
            logger.error(f"Error updating branding: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def update_contact_info(
        organization: Organization,
        data: Dict[str, Any]
    ) -> Organization:
        """
        Update issuer contact information.
        
        Args:
            organization: Organization to update
            data: Dictionary with contact fields
        
        Returns:
            Updated Organization instance
        """
        try:
            if 'official_email' in data:
                organization.official_email = data['official_email']
            
            if 'official_phone' in data:
                organization.official_phone = data['official_phone']
            
            if 'website_url' in data:
                organization.website_url = data['website_url']
            
            organization.save()
            logger.info(f"Contact info updated for issuer '{organization.name}'")
            return organization
            
        except Exception as e:
            logger.error(f"Error updating contact info: {str(e)}")
            raise
    
    @staticmethod
    def get_notification_preferences(organization: Organization) -> Dict[str, Any]:
        """
        Get issuer notification preferences.
        
        Args:
            organization: Organization to get preferences for
        
        Returns:
            Dictionary with notification preferences
        """
        # Default preferences - can be extended to store in database
        return {
            'email_on_credential_issued': True,
            'email_on_credential_revoked': True,
            'email_on_bulk_job_complete': True,
            'email_on_verification_activity': True,
            'email_on_account_status_change': True,
            'email_on_security_alert': True,
            'push_notifications': True,
            'notification_frequency': 'immediate',  # immediate, daily, weekly
        }
    
    @staticmethod
    @transaction.atomic
    def update_notification_preferences(
        organization: Organization,
        preferences: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Update issuer notification preferences.
        
        Args:
            organization: Organization to update
            preferences: Dictionary with preference updates
        
        Returns:
            Updated preferences
        """
        try:
            # In a real implementation, save to database
            # For now, return the preferences as-is
            logger.info(f"Notification preferences updated for issuer '{organization.name}'")
            return preferences
            
        except Exception as e:
            logger.error(f"Error updating notification preferences: {str(e)}")
            raise
    
    @staticmethod
    def get_security_settings(organization: Organization) -> Dict[str, Any]:
        """
        Get issuer security settings.
        
        Args:
            organization: Organization to get settings for
        
        Returns:
            Dictionary with security settings
        """
        return {
            'api_enabled': True,
            'api_rate_limit': 1000,  # requests per hour
            'ip_whitelist_enabled': False,
            'ip_whitelist': [],
            'webhook_enabled': False,
            'webhook_url': None,
            'webhook_secret': None,
            'audit_log_retention_days': 90,
        }
    
    @staticmethod
    @transaction.atomic
    def update_security_settings(
        organization: Organization,
        settings: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Update issuer security settings.
        
        Args:
            organization: Organization to update
            settings: Dictionary with security settings
        
        Returns:
            Updated security settings
        """
        try:
            # Validate settings
            if 'api_rate_limit' in settings:
                if not isinstance(settings['api_rate_limit'], int) or settings['api_rate_limit'] < 1:
                    raise ValueError("API rate limit must be a positive integer")
            
            if 'webhook_url' in settings and settings['webhook_url']:
                if not settings['webhook_url'].startswith('https://'):
                    raise ValueError("Webhook URL must use HTTPS")
            
            # In a real implementation, save to database
            logger.info(f"Security settings updated for issuer '{organization.name}'")
            return settings
            
        except Exception as e:
            logger.error(f"Error updating security settings: {str(e)}")
            raise
    
    @staticmethod
    def get_api_credentials(organization: Organization) -> Dict[str, Any]:
        """
        Get issuer API credentials.
        
        Args:
            organization: Organization to get credentials for
        
        Returns:
            Dictionary with API credentials (secret masked)
        """
        return {
            'client_id': organization.api_client_id,
            'client_secret': '***' + (organization.api_client_secret[-4:] if organization.api_client_secret else ''),
            'sandbox_enabled': organization.sandbox_enabled,
            'production_enabled': organization.production_enabled,
        }
    
    @staticmethod
    @transaction.atomic
    def regenerate_api_credentials(organization: Organization) -> Dict[str, Any]:
        """
        Regenerate issuer API credentials.
        
        Args:
            organization: Organization to regenerate credentials for
        
        Returns:
            Dictionary with new API credentials
        """
        try:
            import secrets
            import string
            
            # Generate new credentials
            client_id = f"issuer_{organization.id}_{secrets.token_hex(8)}"
            client_secret = secrets.token_urlsafe(32)
            
            organization.api_client_id = client_id
            organization.api_client_secret = client_secret
            organization.save()
            
            logger.info(f"API credentials regenerated for issuer '{organization.name}'")
            
            return {
                'client_id': client_id,
                'client_secret': client_secret,
                'sandbox_enabled': organization.sandbox_enabled,
                'production_enabled': organization.production_enabled,
            }
            
        except Exception as e:
            logger.error(f"Error regenerating API credentials: {str(e)}")
            raise
    
    @staticmethod
    def get_audit_log(
        organization: Organization,
        limit: int = 50,
        offset: int = 0
    ) -> Dict[str, Any]:
        """
        Get issuer audit log.
        
        Args:
            organization: Organization to get audit log for
            limit: Number of records to return
            offset: Offset for pagination
        
        Returns:
            Dictionary with audit log entries
        """
        from organizations.models import RegistrationAuditLog
        
        logs = RegistrationAuditLog.objects.filter(
            organization=organization
        ).order_by('-timestamp')[offset:offset + limit]
        
        return {
            'total': RegistrationAuditLog.objects.filter(organization=organization).count(),
            'limit': limit,
            'offset': offset,
            'logs': [
                {
                    'id': str(log.id),
                    'action': log.action,
                    'description': log.description,
                    'performed_by': log.performed_by.email if log.performed_by else 'System',
                    'ip_address': log.ip_address,
                    'timestamp': log.timestamp.isoformat(),
                }
                for log in logs
            ]
        }
