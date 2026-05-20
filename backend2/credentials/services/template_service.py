"""
Template Service

Handles credential template management for issuers.
"""

import logging
from typing import Dict, List, Any, Optional
from django.db import transaction

from credentials.models import CredentialTemplate, TemplateField
from organizations.models import Organization

logger = logging.getLogger(__name__)


class TemplateService:
    """Service for managing credential templates."""
    
    @staticmethod
    @transaction.atomic
    def create_template(
        organization: Organization,
        name: str,
        template_type: str,
        title: str,
        body_text: str,
        orientation: str = 'portrait',
        font_style: str = 'default',
        border_style: str = 'none',
        accent_color: str = '#000000',
        background_image_url: Optional[str] = None,
        background_preset: Optional[str] = None,
        logo_position: Optional[Dict] = None,
        seal_position: Optional[Dict] = None,
        qr_code_position: Optional[Dict] = None,
        signature_position: Optional[Dict] = None,
        description: str = '',
    ) -> CredentialTemplate:
        """
        Create a new credential template.
        
        Args:
            organization: Organization creating the template
            name: Template name
            template_type: Type of template (certificate, academic, award, etc.)
            title: Credential title
            body_text: Body text with {{variables}}
            orientation: Portrait, landscape, or card
            font_style: Font style
            border_style: Border style
            accent_color: Accent color in hex
            background_image_url: Custom background image URL
            background_preset: Preset background name
            logo_position: Logo position dict
            seal_position: Seal position dict
            qr_code_position: QR code position dict
            signature_position: Signature position dict
            description: Template description
        
        Returns:
            Created CredentialTemplate instance
        """
        try:
            template = CredentialTemplate.objects.create(
                organization=organization,
                name=name,
                template_type=template_type,
                title=title,
                body_text=body_text,
                orientation=orientation,
                font_style=font_style,
                border_style=border_style,
                accent_color=accent_color,
                background_image_url=background_image_url,
                background_preset=background_preset,
                logo_position=logo_position or {},
                seal_position=seal_position or {},
                qr_code_position=qr_code_position or {},
                signature_position=signature_position or {},
                description=description,
                is_active=True,
            )
            
            logger.info(f"Template '{name}' created for organization '{organization.name}'")
            return template
            
        except Exception as e:
            logger.error(f"Error creating template: {str(e)}")
            raise
    
    @staticmethod
    def get_templates(organization: Organization) -> List[CredentialTemplate]:
        """
        Get all active templates for an organization.
        
        Args:
            organization: Organization to get templates for
        
        Returns:
            List of CredentialTemplate instances
        """
        return CredentialTemplate.objects.filter(
            organization=organization,
            is_active=True
        ).order_by('-created_at')
    
    @staticmethod
    def get_template(template_id: str) -> CredentialTemplate:
        """
        Get a specific template.
        
        Args:
            template_id: ID of template to get
        
        Returns:
            CredentialTemplate instance
        
        Raises:
            CredentialTemplate.DoesNotExist: If template not found
        """
        return CredentialTemplate.objects.get(id=template_id)
    
    @staticmethod
    @transaction.atomic
    def update_template(
        template_id: str,
        data: Dict[str, Any]
    ) -> CredentialTemplate:
        """
        Update a template.
        
        Args:
            template_id: ID of template to update
            data: Dictionary with fields to update
        
        Returns:
            Updated CredentialTemplate instance
        
        Raises:
            CredentialTemplate.DoesNotExist: If template not found
        """
        try:
            template = CredentialTemplate.objects.get(id=template_id)
            
            # Update allowed fields
            allowed_fields = [
                'name', 'description', 'title', 'body_text',
                'orientation', 'font_style', 'border_style', 'accent_color',
                'background_image_url', 'background_preset',
                'logo_position', 'seal_position', 'qr_code_position', 'signature_position'
            ]
            
            for field in allowed_fields:
                if field in data:
                    setattr(template, field, data[field])
            
            template.save()
            logger.info(f"Template '{template.name}' updated")
            return template
            
        except CredentialTemplate.DoesNotExist:
            logger.error(f"Template {template_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error updating template: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def deactivate_template(template_id: str) -> None:
        """
        Deactivate a template (soft delete).
        
        Args:
            template_id: ID of template to deactivate
        
        Raises:
            CredentialTemplate.DoesNotExist: If template not found
        """
        try:
            template = CredentialTemplate.objects.get(id=template_id)
            template.is_active = False
            template.save()
            logger.info(f"Template '{template.name}' deactivated")
        except CredentialTemplate.DoesNotExist:
            logger.error(f"Template {template_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error deactivating template: {str(e)}")
            raise
    
    @staticmethod
    def preview_template(
        template_id: str,
        sample_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Get template preview with sample data.
        
        Args:
            template_id: ID of template to preview
            sample_data: Sample data to fill template with
        
        Returns:
            Dictionary with template preview data
        
        Raises:
            CredentialTemplate.DoesNotExist: If template not found
        """
        try:
            template = CredentialTemplate.objects.get(id=template_id)
            
            # Replace variables in body text
            body_text = template.body_text
            for key, value in sample_data.items():
                body_text = body_text.replace(f"{{{{{key}}}}}", str(value))
            
            return {
                'template_id': str(template.id),
                'name': template.name,
                'title': template.title,
                'body_text': body_text,
                'template_type': template.template_type,
                'orientation': template.orientation,
                'font_style': template.font_style,
                'border_style': template.border_style,
                'accent_color': template.accent_color,
                'background_image_url': template.background_image_url,
                'logo_position': template.logo_position,
                'seal_position': template.seal_position,
                'qr_code_position': template.qr_code_position,
                'signature_position': template.signature_position,
                'fields': [
                    {
                        'field_name': field.field_name,
                        'label': field.label,
                        'field_type': field.field_type,
                        'is_required': field.is_required,
                        'value': sample_data.get(field.field_name, ''),
                    }
                    for field in template.fields.all().order_by('order')
                ],
            }
        except CredentialTemplate.DoesNotExist:
            logger.error(f"Template {template_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error previewing template: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def add_field(
        template_id: str,
        field_name: str,
        label: str,
        field_type: str = 'text',
        is_required: bool = False,
        default_value: Optional[str] = None,
        dropdown_options: Optional[List[str]] = None,
        position: Optional[Dict] = None,
        order: int = 0,
    ) -> TemplateField:
        """
        Add a custom field to a template.
        
        Args:
            template_id: ID of template
            field_name: Machine-readable field name
            label: User-friendly label
            field_type: Field type (text, number, date, dropdown)
            is_required: Whether field is required
            default_value: Default value
            dropdown_options: Options for dropdown field
            position: Field position dict
            order: Display order
        
        Returns:
            Created TemplateField instance
        
        Raises:
            CredentialTemplate.DoesNotExist: If template not found
        """
        try:
            template = CredentialTemplate.objects.get(id=template_id)
            
            field = TemplateField.objects.create(
                template=template,
                field_name=field_name,
                label=label,
                field_type=field_type,
                is_required=is_required,
                default_value=default_value,
                dropdown_options=dropdown_options or [],
                position=position or {},
                order=order,
            )
            
            logger.info(f"Field '{field_name}' added to template '{template.name}'")
            return field
            
        except CredentialTemplate.DoesNotExist:
            logger.error(f"Template {template_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error adding field: {str(e)}")
            raise
    
    @staticmethod
    def get_template_fields(template_id: str) -> List[TemplateField]:
        """
        Get all fields for a template.
        
        Args:
            template_id: ID of template
        
        Returns:
            List of TemplateField instances
        
        Raises:
            CredentialTemplate.DoesNotExist: If template not found
        """
        template = CredentialTemplate.objects.get(id=template_id)
        return template.fields.all().order_by('order')
    
    @staticmethod
    @transaction.atomic
    def update_field(
        field_id: str,
        data: Dict[str, Any]
    ) -> TemplateField:
        """
        Update a template field.
        
        Args:
            field_id: ID of field to update
            data: Dictionary with fields to update
        
        Returns:
            Updated TemplateField instance
        
        Raises:
            TemplateField.DoesNotExist: If field not found
        """
        try:
            field = TemplateField.objects.get(id=field_id)
            
            allowed_fields = [
                'label', 'field_type', 'is_required', 'default_value',
                'dropdown_options', 'position', 'order'
            ]
            
            for field_name in allowed_fields:
                if field_name in data:
                    setattr(field, field_name, data[field_name])
            
            field.save()
            logger.info(f"Field '{field.label}' updated")
            return field
            
        except TemplateField.DoesNotExist:
            logger.error(f"Field {field_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error updating field: {str(e)}")
            raise
    
    @staticmethod
    @transaction.atomic
    def delete_field(field_id: str) -> None:
        """
        Delete a template field.
        
        Args:
            field_id: ID of field to delete
        
        Raises:
            TemplateField.DoesNotExist: If field not found
        """
        try:
            field = TemplateField.objects.get(id=field_id)
            field.delete()
            logger.info(f"Field '{field.label}' deleted")
        except TemplateField.DoesNotExist:
            logger.error(f"Field {field_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error deleting field: {str(e)}")
            raise
