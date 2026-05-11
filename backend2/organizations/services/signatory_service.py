"""
Signatory Service

Handles signatory management for issuer organizations.
"""

import logging
from typing import List, Optional, Dict, Any
from django.db import transaction

from organizations.models import Organization, Signatory

logger = logging.getLogger(__name__)


class SignatoryService:
    """Service for managing organization signatories."""
    
    @staticmethod
    @transaction.atomic
    def add_signatory(
        organization: Organization,
        name: str,
        title: str,
        signature_url: str,
        is_primary: bool = False
    ) -> Signatory:
        """
        Add a new signatory to an organization.
        
        Args:
            organization: Organization to add signatory to
            name: Signatory name
            title: Signatory title/position
            signature_url: URL to signature image
            is_primary: Whether this is the primary signatory
        
        Returns:
            Created Signatory instance
        
        Raises:
            ValueError: If signatory with same name already exists
        """
        try:
            # Check if signatory with same name already exists
            if Signatory.objects.filter(
                organization=organization,
                name=name
            ).exists():
                raise ValueError(f"Signatory '{name}' already exists for this organization")
            
            # If this is primary, unset other primary signatories
            if is_primary:
                Signatory.objects.filter(
                    organization=organization,
                    is_primary=True
                ).update(is_primary=False)
            
            # Create signatory
            signatory = Signatory.objects.create(
                organization=organization,
                name=name,
                title=title,
                signature_url=signature_url,
                is_primary=is_primary,
                is_active=True
            )
            
            logger.info(
                f"Signatory '{name}' added to organization '{organization.name}'"
            )
            return signatory
            
        except Exception as e:
            logger.error(f"Error adding signatory: {str(e)}")
            raise
    
    @staticmethod
    def get_signatories(organization: Organization) -> List[Signatory]:
        """
        Get all signatories for an organization.
        
        Args:
            organization: Organization to get signatories for
        
        Returns:
            List of Signatory instances
        """
        return Signatory.objects.filter(
            organization=organization,
            is_active=True
        ).order_by('-is_primary', '-created_at')
    
    @staticmethod
    def get_primary_signatory(organization: Organization) -> Optional[Signatory]:
        """
        Get the primary signatory for an organization.
        
        Args:
            organization: Organization to get primary signatory for
        
        Returns:
            Primary Signatory instance or None
        """
        return Signatory.objects.filter(
            organization=organization,
            is_primary=True,
            is_active=True
        ).first()
    
    @staticmethod
    @transaction.atomic
    def update_signatory(
        signatory_id: str,
        data: Dict[str, Any]
    ) -> Signatory:
        """
        Update a signatory.
        
        Args:
            signatory_id: ID of signatory to update
            data: Dictionary with fields to update
        
        Returns:
            Updated Signatory instance
        
        Raises:
            Signatory.DoesNotExist: If signatory not found
        """
        try:
            signatory = Signatory.objects.get(id=signatory_id)
            
            # Update fields
            if 'name' in data:
                # Check if new name already exists
                if Signatory.objects.filter(
                    organization=signatory.organization,
                    name=data['name']
                ).exclude(id=signatory_id).exists():
                    raise ValueError(f"Signatory '{data['name']}' already exists")
                signatory.name = data['name']
            
            if 'title' in data:
                signatory.title = data['title']
            
            if 'signature_url' in data:
                signatory.signature_url = data['signature_url']
            
            if 'is_primary' in data and data['is_primary']:
                # Unset other primary signatories
                Signatory.objects.filter(
                    organization=signatory.organization,
                    is_primary=True
                ).exclude(id=signatory_id).update(is_primary=False)
                signatory.is_primary = True
            
            signatory.save()
            logger.info(f"Signatory '{signatory.name}' updated")
            return signatory
            
        except Signatory.DoesNotExist:
            logger.error(f"Signatory {signatory_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error updating signatory: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def delete_signatory(signatory_id: str) -> None:
        """
        Delete a signatory (soft delete - mark as inactive).
        
        Args:
            signatory_id: ID of signatory to delete
        
        Raises:
            Signatory.DoesNotExist: If signatory not found
        """
        try:
            signatory = Signatory.objects.get(id=signatory_id)
            
            # If this was primary, set another as primary
            if signatory.is_primary:
                next_signatory = Signatory.objects.filter(
                    organization=signatory.organization,
                    is_active=True
                ).exclude(id=signatory_id).first()
                
                if next_signatory:
                    next_signatory.is_primary = True
                    next_signatory.save()
            
            # Soft delete
            signatory.is_active = False
            signatory.save()
            
            logger.info(f"Signatory '{signatory.name}' deleted")
            
        except Signatory.DoesNotExist:
            logger.error(f"Signatory {signatory_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error deleting signatory: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def set_primary_signatory(signatory_id: str) -> Signatory:
        """
        Set a signatory as primary.
        
        Args:
            signatory_id: ID of signatory to set as primary
        
        Returns:
            Updated Signatory instance
        
        Raises:
            Signatory.DoesNotExist: If signatory not found
        """
        try:
            signatory = Signatory.objects.get(id=signatory_id)
            signatory.set_as_primary()
            logger.info(f"Signatory '{signatory.name}' set as primary")
            return signatory
            
        except Signatory.DoesNotExist:
            logger.error(f"Signatory {signatory_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error setting primary signatory: {str(e)}")
            raise
