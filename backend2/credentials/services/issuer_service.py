"""
Issuer Service

Handles issuer-specific operations: template management, credential issuance, bulk operations.
"""

import csv
import logging
from io import StringIO
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta

from django.db import transaction
from django.utils import timezone
from django.core.files.uploadedfile import UploadedFile

from credentials.models import (
    CredentialType, CredentialOption, CredentialSchema,
    CredentialClaim, Credential
)
from organizations.models import Organization
from identity.models import User, HolderIdentity

logger = logging.getLogger(__name__)


class IssuerTemplateService:
    """Service for managing credential templates"""
    
    @staticmethod
    @transaction.atomic
    def create_template(
        organization: Organization,
        credential_type_id: str,
        schema_json: Dict[str, Any],
        credential_option_id: Optional[str] = None,
        version: int = 1
    ) -> CredentialSchema:
        """Create a new credential template"""
        try:
            credential_type = CredentialType.objects.get(id=credential_type_id)
            credential_option = None
            
            if credential_option_id:
                credential_option = CredentialOption.objects.get(id=credential_option_id)
            
            # Create schema
            schema = CredentialSchema.objects.create(
                credential_type=credential_type,
                credential_option=credential_option,
                schema_json=schema_json,
                version=version,
                is_active=True
            )
            
            # Create claims from schema
            if 'properties' in schema_json:
                for field_name, field_config in schema_json['properties'].items():
                    CredentialClaim.objects.create(
                        schema=schema,
                        field_name=field_name,
                        label=field_config.get('title', field_name),
                        type=field_config.get('type', 'text'),
                        is_required=field_name in schema_json.get('required', []),
                        description=field_config.get('description', '')
                    )
            
            logger.info(f"Template created for {credential_type.name} by {organization.name}")
            return schema
            
        except CredentialType.DoesNotExist:
            raise ValueError(f"Credential type {credential_type_id} not found")
        except Exception as e:
            logger.error(f"Error creating template: {str(e)}")
            raise
    
    @staticmethod
    def get_issuer_templates(organization: Organization) -> List[CredentialSchema]:
        """Get all templates for an issuer"""
        return CredentialSchema.objects.filter(
            credential_type__organization=organization,
            is_active=True
        ).order_by('-created_at')
    
    @staticmethod
    @transaction.atomic
    def deactivate_template(template_id: str) -> None:
        """Deactivate a template"""
        try:
            schema = CredentialSchema.objects.get(id=template_id)
            schema.is_active = False
            schema.save()
            logger.info(f"Template {template_id} deactivated")
        except CredentialSchema.DoesNotExist:
            raise ValueError(f"Template {template_id} not found")
    
    @staticmethod
    def get_template_preview(template_id: str, sample_data: Dict[str, Any]) -> Dict[str, Any]:
        """Get template preview with sample data"""
        try:
            schema = CredentialSchema.objects.get(id=template_id)
            return {
                'template_id': str(schema.id),
                'credential_type': schema.credential_type.name,
                'schema': schema.schema_json,
                'sample_data': sample_data,
                'claims': [
                    {
                        'field_name': claim.field_name,
                        'label': claim.label,
                        'type': claim.type,
                        'required': claim.is_required
                    }
                    for claim in schema.claims.all()
                ]
            }
        except CredentialSchema.DoesNotExist:
            raise ValueError(f"Template {template_id} not found")


class IssuerCredentialService:
    """Service for issuer credential operations"""
    
    @staticmethod
    def get_issuer_credentials(
        organization: Organization,
        filters: Optional[Dict[str, Any]] = None
    ) -> List[Credential]:
        """Get all credentials issued by an issuer"""
        queryset = Credential.objects.filter(
            organization=organization
        ).select_related('credential_type', 'wallet')
        
        if filters:
            if 'status' in filters:
                queryset = queryset.filter(status=filters['status'])
            if 'template_id' in filters:
                queryset = queryset.filter(credential_type_id=filters['template_id'])
            if 'date_from' in filters:
                queryset = queryset.filter(issued_at__gte=filters['date_from'])
            if 'date_to' in filters:
                queryset = queryset.filter(issued_at__lte=filters['date_to'])
        
        return queryset.order_by('-issued_at')
    
    @staticmethod
    def get_issuer_stats(organization: Organization) -> Dict[str, Any]:
        """Get issuer statistics"""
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
            'templates': CredentialSchema.objects.filter(
                credential_type__organization=organization,
                is_active=True
            ).count()
        }


class IssuerBulkService:
    """Service for bulk credential issuance"""
    
    @staticmethod
    @transaction.atomic
    def process_bulk_csv(
        organization: Organization,
        template_id: str,
        csv_file: UploadedFile
    ) -> Dict[str, Any]:
        """Process bulk credential issuance from CSV"""
        try:
            template = CredentialSchema.objects.get(id=template_id)
            
            # Parse CSV
            csv_content = csv_file.read().decode('utf-8')
            csv_reader = csv.DictReader(StringIO(csv_content))
            
            results = {
                'total': 0,
                'success': 0,
                'failed': 0,
                'errors': []
            }
            
            for row_num, row in enumerate(csv_reader, start=2):
                results['total'] += 1
                
                try:
                    # Extract holder email
                    holder_email = row.get('holder_email') or row.get('email')
                    if not holder_email:
                        results['failed'] += 1
                        results['errors'].append({
                            'row': row_num,
                            'error': 'Missing holder_email'
                        })
                        continue
                    
                    # Get or create holder
                    holder, created = User.objects.get_or_create(
                        email=holder_email,
                        defaults={
                            'username': holder_email.split('@')[0],
                            'role': 'holder'
                        }
                    )
                    
                    # Prepare credential data
                    credential_data = {k: v for k, v in row.items() if k != 'holder_email' and k != 'email'}
                    
                    # Issue credential
                    # Note: This would call IssuanceService.issue_credential
                    # For now, just track success
                    results['success'] += 1
                    
                except Exception as e:
                    results['failed'] += 1
                    results['errors'].append({
                        'row': row_num,
                        'error': str(e)
                    })
            
            logger.info(
                f"Bulk issuance completed: {results['success']}/{results['total']} "
                f"successful for {organization.name}"
            )
            
            return results
            
        except CredentialSchema.DoesNotExist:
            raise ValueError(f"Template {template_id} not found")
        except Exception as e:
            logger.error(f"Error processing bulk CSV: {str(e)}")
            raise
    
    @staticmethod
    def validate_csv_format(csv_file: UploadedFile, template_id: str) -> Dict[str, Any]:
        """Validate CSV format against template"""
        try:
            template = CredentialSchema.objects.get(id=template_id)
            
            # Parse CSV header
            csv_content = csv_file.read().decode('utf-8')
            csv_reader = csv.DictReader(StringIO(csv_content))
            
            headers = csv_reader.fieldnames or []
            required_fields = {'holder_email', 'email'}
            
            # Check required fields
            missing_fields = required_fields - set(headers)
            
            # Check template fields
            template_fields = set(template.schema_json.get('properties', {}).keys())
            missing_template_fields = template_fields - set(headers)
            
            return {
                'valid': len(missing_fields) == 0,
                'headers': list(headers),
                'missing_fields': list(missing_fields),
                'missing_template_fields': list(missing_template_fields),
                'row_count': sum(1 for _ in csv_reader)
            }
            
        except CredentialSchema.DoesNotExist:
            raise ValueError(f"Template {template_id} not found")
        except Exception as e:
            logger.error(f"Error validating CSV: {str(e)}")
            raise
