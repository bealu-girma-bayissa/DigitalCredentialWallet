"""
Template-based Credential Issuance Service

Service for issuing credentials using credential templates with issuer branding.
Supports single issuance, bulk CSV upload, and credential rendering with templates.
"""

from __future__ import annotations

import uuid
import csv
import io
import secrets
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from django.utils import timezone
from django.db import transaction
from django.core.files.base import ContentFile
from django.core.mail import send_mail
from django.template.loader import render_to_string

from credentials.models import Credential, CredentialTemplate, TemplateField
from credentials.services.issuance_service import IssuanceService
from credentials.services.status_list_service import StatusListService
from credentials.services.sharing_service import CredentialSharingService
from organizations.models import Organization, Signatory
from identity.models import User, Wallet


class TemplateIssuanceService:
    """Service for template-based credential issuance."""
    
    def __init__(self):
        self.issuance_service = IssuanceService()
        self.status_list_service = StatusListService()
    
    def issue_credential_from_template(
        self,
        template: CredentialTemplate,
        holder_email: str,
        field_values: Dict[str, Any],
        issuer_user: User,
        expiry_days: Optional[int] = None,
        reason: Optional[str] = None,
    ) -> Credential:
        """
        Issue a single credential using a template.
        
        Args:
            template: CredentialTemplate instance
            holder_email: Email of the credential holder
            field_values: Dictionary of field values for the credential
            issuer_user: User issuing the credential
            expiry_days: Number of days until credential expires
            reason: Optional reason for issuance
            
        Returns:
            Issued Credential instance
        """
        # Validate field values against template
        self._validate_field_values(template, field_values)
        
        # Resolve or create holder
        holder, wallet = self._resolve_or_create_holder(holder_email)
        
        # Prepare credential data
        credential_data = self._prepare_credential_data(
            template=template,
            holder=holder,
            field_values=field_values,
            issuer_user=issuer_user,
        )
        
        # Set expiry if specified
        if expiry_days:
            credential_data['expires_at'] = timezone.now() + timedelta(days=expiry_days)
        
        # Issue credential using existing issuance service
        credential = self.issuance_service.issue_credential(
            holder=holder,
            organization=template.organization,
            credential_type=template.organization.credential_types.first(),  # Get default type
            credential_option=None,
            claims=credential_data['claims'],
            reviewer=issuer_user,
            request_obj=None,
        )
        
        # Store template reference and field values
        credential.render_metadata = {
            'template_id': str(template.id),
            'template_name': template.name,
            'field_values': field_values,
            'issuer_logo_url': template.organization.logo_url,
            'issuer_seal_url': template.organization.seal_url,
            'issuer_brand_color': template.organization.brand_color,
            'issuer_id': str(template.organization.issuer_id) if template.organization.issuer_id else None,
        }
        credential.save()
        
        return credential
    
    def bulk_issue_credentials(
        self,
        template: CredentialTemplate,
        csv_file_content: str,
        issuer_user: User,
        expiry_days: Optional[int] = None,
    ) -> Dict[str, Any]:
        """
        Issue multiple credentials from a CSV file.
        
        CSV format:
        holder_email,field1,field2,field3,...
        user1@example.com,value1,value2,value3,...
        user2@example.com,value1,value2,value3,...
        
        Args:
            template: CredentialTemplate instance
            csv_file_content: CSV file content as string
            issuer_user: User issuing the credentials
            expiry_days: Number of days until credentials expire
            
        Returns:
            Dictionary with job results:
            {
                'total': int,
                'success': int,
                'failed': int,
                'results': [
                    {
                        'row': int,
                        'holder_email': str,
                        'status': 'success' | 'failed',
                        'credential_id': str (if success),
                        'error': str (if failed),
                    }
                ]
            }
        """
        results = {
            'total': 0,
            'success': 0,
            'failed': 0,
            'results': [],
        }
        
        try:
            # Parse CSV
            csv_reader = csv.DictReader(io.StringIO(csv_file_content))
            
            if not csv_reader.fieldnames:
                raise ValueError("CSV file is empty")
            
            # First column must be holder_email
            if csv_reader.fieldnames[0] != 'holder_email':
                raise ValueError("First column must be 'holder_email'")
            
            # Get field names from template
            template_field_names = set(
                template.fields.values_list('field_name', flat=True)
            )
            csv_field_names = set(csv_reader.fieldnames[1:])
            
            # Validate CSV columns match template fields
            missing_fields = template_field_names - csv_field_names
            if missing_fields:
                raise ValueError(
                    f"CSV missing required fields: {', '.join(missing_fields)}"
                )
            
            # Process each row
            for row_num, row in enumerate(csv_reader, start=2):  # Start at 2 (header is 1)
                results['total'] += 1
                holder_email = row.get('holder_email', '').strip()
                
                if not holder_email:
                    results['failed'] += 1
                    results['results'].append({
                        'row': row_num,
                        'holder_email': '',
                        'status': 'failed',
                        'error': 'holder_email is required',
                    })
                    continue
                
                try:
                    # Extract field values
                    field_values = {
                        field_name: row.get(field_name, '')
                        for field_name in template_field_names
                    }
                    
                    # Issue credential
                    credential = self.issue_credential_from_template(
                        template=template,
                        holder_email=holder_email,
                        field_values=field_values,
                        issuer_user=issuer_user,
                        expiry_days=expiry_days,
                    )
                    
                    results['success'] += 1
                    results['results'].append({
                        'row': row_num,
                        'holder_email': holder_email,
                        'status': 'success',
                        'credential_id': str(credential.id),
                    })
                    
                except Exception as e:
                    results['failed'] += 1
                    results['results'].append({
                        'row': row_num,
                        'holder_email': holder_email,
                        'status': 'failed',
                        'error': str(e),
                    })
        
        except Exception as e:
            results['failed'] = results['total']
            results['results'] = [{
                'row': 0,
                'holder_email': '',
                'status': 'failed',
                'error': f"CSV parsing error: {str(e)}",
            }]
        
        return results
    
    def preview_credential_from_template(
        self,
        template: CredentialTemplate,
        field_values: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Preview a credential with template and field values.
        
        Args:
            template: CredentialTemplate instance
            field_values: Dictionary of field values
            
        Returns:
            Preview data with rendered content
        """
        self._validate_field_values(template, field_values)
        
        # Render template with field values
        rendered_content = self._render_template(template, field_values)
        
        # Generate sample QR code
        qr_data = {
            'credential_id': str(uuid.uuid4()),
            'issuer_id': str(template.organization.issuer_id) if template.organization.issuer_id else None,
            'template_id': str(template.id),
            'issued_at': timezone.now().isoformat(),
        }
        # Create a temporary credential for QR code generation
        temp_credential = Credential(
            holder_did=f"did:example:{uuid.uuid4().hex[:12]}",
            organization=template.organization,
            credential_type=template.organization.credential_types.first(),
            credential_jwt="",
        )
        qr_code = CredentialSharingService.generate_qr_code(
            temp_credential,
            f"https://credentials.example.com/verify/{uuid.uuid4()}"
        )
        
        return {
            'template_id': str(template.id),
            'template_name': template.name,
            'rendered_content': rendered_content,
            'field_values': field_values,
            'qr_code': qr_code,
            'issuer_info': {
                'name': template.organization.name,
                'logo_url': template.organization.logo_url,
                'seal_url': template.organization.seal_url,
                'brand_color': template.organization.brand_color,
                'issuer_id': str(template.organization.issuer_id) if template.organization.issuer_id else None,
            },
        }
    
    def get_issued_credentials(
        self,
        organization: Organization,
        template_id: Optional[str] = None,
        status: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
    ) -> List[Credential]:
        """
        Get credentials issued by an organization.
        
        Args:
            organization: Organization instance
            template_id: Filter by template ID
            status: Filter by credential status
            start_date: Filter by issue date (from)
            end_date: Filter by issue date (to)
            
        Returns:
            List of Credential instances
        """
        queryset = Credential.objects.filter(organization=organization)
        
        if template_id:
            queryset = queryset.filter(
                render_metadata__template_id=template_id
            )
        
        if status:
            queryset = queryset.filter(status=status)
        
        if start_date:
            queryset = queryset.filter(issued_at__gte=start_date)
        
        if end_date:
            queryset = queryset.filter(issued_at__lte=end_date)
        
        return queryset.order_by('-issued_at')
    
    def revoke_credential(
        self,
        credential: Credential,
        revoked_by: User,
        reason: str = '',
    ) -> Credential:
        """
        Revoke a credential.
        
        Args:
            credential: Credential instance to revoke
            revoked_by: User revoking the credential
            reason: Reason for revocation
            
        Returns:
            Updated Credential instance
        """
        credential.status = Credential.Status.REVOKED
        credential.save()
        
        # Create revocation record
        from credentials.models import Revocation
        Revocation.objects.create(
            credential=credential,
            revoked_by=revoked_by,
            reason=reason,
        )
        
        # Update status list
        self.status_list_service.revoke_credential(credential)
        
        return credential
    
    def expire_credential(
        self,
        credential: Credential,
        expired_by: User,
        reason: str = '',
    ) -> Credential:
        """
        Manually expire a credential.
        
        Args:
            credential: Credential instance to expire
            expired_by: User expiring the credential
            reason: Reason for expiration
            
        Returns:
            Updated Credential instance
        """
        credential.status = Credential.Status.EXPIRED
        credential.save()
        
        # Create revocation record (for audit trail)
        from credentials.models import Revocation
        Revocation.objects.create(
            credential=credential,
            revoked_by=expired_by,
            reason=f"Manually expired: {reason}" if reason else "Manually expired",
        )
        
        return credential
    
    def set_credential_expiry(
        self,
        credential: Credential,
        expiry_days: int,
    ) -> Credential:
        """
        Set or update credential expiry date.
        
        Args:
            credential: Credential instance
            expiry_days: Number of days until expiry
            
        Returns:
            Updated Credential instance
        """
        credential.expires_at = timezone.now() + timedelta(days=expiry_days)
        credential.save()
        return credential
    
    # Private helper methods
    
    def _validate_field_values(
        self,
        template: CredentialTemplate,
        field_values: Dict[str, Any],
    ) -> None:
        """Validate field values against template requirements."""
        template_fields = template.fields.all()
        
        for field in template_fields:
            value = field_values.get(field.field_name)
            
            # Check required fields
            if field.is_required and not value:
                raise ValueError(
                    f"Required field '{field.label}' is missing"
                )
            
            # Validate field type
            if value:
                self._validate_field_type(field, value)
    
    def _validate_field_type(
        self,
        field: TemplateField,
        value: Any,
    ) -> None:
        """Validate field value matches field type."""
        if field.field_type == 'number':
            try:
                float(value)
            except (ValueError, TypeError):
                raise ValueError(
                    f"Field '{field.label}' must be a number"
                )
        
        elif field.field_type == 'date':
            try:
                datetime.fromisoformat(str(value))
            except (ValueError, TypeError):
                raise ValueError(
                    f"Field '{field.label}' must be a valid date (ISO format)"
                )
        
        elif field.field_type == 'dropdown':
            if field.dropdown_options and value not in field.dropdown_options:
                raise ValueError(
                    f"Field '{field.label}' has invalid value. "
                    f"Must be one of: {', '.join(field.dropdown_options)}"
                )
    
    def _resolve_or_create_holder(
        self,
        holder_email: str,
    ) -> Tuple[User, Wallet]:
        """
        Resolve or create a holder user and wallet.
        
        Args:
            holder_email: Email of the holder
            
        Returns:
            Tuple of (User, Wallet) instances
        """
        # Try to find existing user
        try:
            user = User.objects.get(email=holder_email)
        except User.DoesNotExist:
            # Create new user
            user = User.objects.create_user(
                email=holder_email,
                username=holder_email.split('@')[0],
                first_name='',
                last_name='',
            )
        
        # Get or create wallet
        wallet, _ = Wallet.objects.get_or_create(
            user=user,
            defaults={'wallet_type': 'default'}
        )
        
        return user, wallet
    
    def _prepare_credential_data(
        self,
        template: CredentialTemplate,
        holder: User,
        field_values: Dict[str, Any],
        issuer_user: User,
    ) -> Dict[str, Any]:
        """
        Prepare credential data for issuance.
        
        Args:
            template: CredentialTemplate instance
            holder: Holder User instance
            field_values: Dictionary of field values
            issuer_user: User issuing the credential
            
        Returns:
            Dictionary with credential data
        """
        # Render template with field values
        rendered_content = self._render_template(template, field_values)
        
        # Prepare claims
        claims = {
            'credential_subject': {
                'name': holder.get_full_name() or holder.email,
                'email': holder.email,
            },
            'credentialSubject': {
                'name': holder.get_full_name() or holder.email,
                'email': holder.email,
            },
        }
        
        # Add field values to claims
        for field_name, value in field_values.items():
            claims['credentialSubject'][field_name] = value
        
        return {
            'claims': claims,
            'rendered_content': rendered_content,
        }
    
    def _render_template(
        self,
        template: CredentialTemplate,
        field_values: Dict[str, Any],
    ) -> str:
        """
        Render template with field values.
        
        Args:
            template: CredentialTemplate instance
            field_values: Dictionary of field values
            
        Returns:
            Rendered template content
        """
        content = template.body_text
        
        # Replace dynamic variables
        for field_name, value in field_values.items():
            placeholder = f"{{{{{field_name}}}}}"
            content = content.replace(placeholder, str(value))
        
        # Replace standard variables
        content = content.replace('{{issue_date}}', timezone.now().strftime('%Y-%m-%d'))
        content = content.replace('{{credential_id}}', str(uuid.uuid4()))
        
        return content
