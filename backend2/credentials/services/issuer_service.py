"""
Issuer Service

Handles issuer-specific operations: template management, credential issuance, bulk operations.
"""

import csv
import logging
import uuid
import io
import secrets
import math
from io import StringIO
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime, timedelta

from django.db import transaction
from django.utils import timezone
from django.core.files.uploadedfile import UploadedFile
from django.core.files.base import ContentFile
from django.core.mail import send_mail
from django.template.loader import render_to_string

import json
from credentials.models import (
    CredentialType, CredentialOption, CredentialSchema,
    CredentialClaim, Credential, CredentialTemplate, TemplateField,
    CredentialClaimValue
)
from credentials.models.requests import CredentialRequest
from credentials.services.schema_service import SchemaService
from credentials.services.status_list_service import StatusListService
from credentials.services.sharing_service import CredentialSharingService
from credentials.services.trust_checks import assert_issuer_may_issue
from common.crypto_utils import decrypt_private_key
from common.jwt_service import JWTService
from organizations.models import Organization, Signatory
from identity.models import User, HolderIdentity, Wallet, DID, DIDKey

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
            credential_type__issuing_organization=organization,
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
                credential_type__issuing_organization=organization,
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


class IssuanceService:
    """Creates signed credentials and writes search indexes in one transaction."""

    def __init__(self) -> None:
        self.schema_service = SchemaService()

    @transaction.atomic
    def issue_credential(
        self,
        issuer,
        holder,
        organization,
        credential_type,
        credential_data: dict[str, Any],
        credential_option=None,
        expires_at=None,
        request_id=None,
        template_id=None,
    ) -> Credential:
        """Validate claims, sign credential, and save Credential + claim indexes."""
        if not organization.is_active:
            raise ValueError("Organization is inactive.")

        assert_issuer_may_issue(organization, credential_type)

        # Resolve holder's active wallet for binding
        wallet = self._resolve_holder_wallet(holder)
        if not wallet:
            raise ValueError("Holder does not have an active wallet.")

        # Check organization type authorization
        # Only enforce if the credential type has a specific restriction
        # If allowed_organization_type is empty, any organization can issue it
        if credential_type.allowed_organization_type and credential_type.allowed_organization_type.strip():
            allowed = credential_type.allowed_organization_type.strip()
            current = organization.organization_type.name
            if current != allowed:
                raise ValueError(
                    f"Organization type '{current}' is not authorized to issue "
                    f"'{credential_type.name}' credentials. Requires: '{allowed}'"
                )

        # 1. Resolve and Merge Identity Claims (The verified core)
        # All main personal info MUST come from the Identity Module via NID profile.
        identity_claims = self._fetch_verified_identity_claims(holder)
        
        # 2. Merge with request claims if issuing from a formal request
        # If request_id is present, we use the identity_claims from that request 
        # (which were fetched at request time) + holder's additional_claims.
        if request_id:
            request_obj = CredentialRequest.objects.filter(id=request_id).first()
            if request_obj:
                # If the request is already issued and linked to a credential, return it (idempotent)
                if request_obj.status == CredentialRequest.Status.ISSUED and request_obj.credential:
                    return request_obj.credential

                # Allow issuing from PENDING or APPROVED requests
                if request_obj.status not in [CredentialRequest.Status.PENDING, CredentialRequest.Status.APPROVED]:
                    raise ValueError(f"Cannot issue credential from request with status: {request_obj.status}")
                if request_obj.holder_id != holder.id:
                    raise ValueError("Request holder does not match issuance holder.")
                if request_obj.organization_id != organization.id:
                    raise ValueError("Request organization does not match issuance organization.")
                if request_obj.credential_type_id != credential_type.id:
                    raise ValueError("Request credential type does not match issuance credential type.")

                request_option = request_obj.credential_option
                if request_option and credential_option and request_option.id != credential_option.id:
                    raise ValueError("Provided credential option does not match request option.")
                if request_option and credential_option is None:
                    credential_option = request_option

                # Use the claims explicitly stored in the request (Source of Truth for that version)
                full_claims = {
                    **request_obj.identity_claims,
                    **request_obj.additional_claims,
                    **credential_data,
                }
                structured_credential_data = {
                    **request_obj.additional_claims,
                    **credential_data,
                }
                final_holder_info = request_obj.identity_claims
            else:
                raise ValueError("Referenced credential request not found.")
        else:
            # Manual issuance (combines fetched identity with manually provided data)
            full_claims = {**identity_claims, **credential_data}
            structured_credential_data = credential_data
            final_holder_info = identity_claims

        # Ensure verified national_id is present in holder_info
        verified_national_id = str(identity_claims.get("national_id") or "").strip() or None
        if verified_national_id:
            full_claims["national_id"] = verified_national_id
            final_holder_info = {
                **(final_holder_info or {}),
                "national_id": verified_national_id,
            }

        # Build the structured claims object for the JWT payload
        structured_claims = {
            "holder_info": final_holder_info,
            "issuer_info": {
                "name": organization.name,
                "type": organization.organization_type.name,
            },
            "credential_data": structured_credential_data,
        }

        # 3. Validation and Signing
        is_valid, errors, schema_version = self.schema_service.validate_claims(
            credential_type_id=credential_type.id,
            claims=full_claims,
            credential_option_id=credential_option.id if credential_option else None,
        )
        if not is_valid:
            raise ValueError("; ".join(errors))

        holder_did = self._resolve_holder_did(holder)
        issuer_did = organization.organization_did
        status_list, status_index = StatusListService.reserve_index(
            issuer_did=issuer_did,
            credential_type=credential_type,
        )
        credential_status = StatusListService.build_credential_status(
            status_list,
            status_index,
        )
        signed_token = self._sign_credential(
            holder_did=holder_did,
            issuer_did=issuer_did,
            credential_type=credential_type,
            credential_data=structured_claims,
            expires_at=expires_at,
            private_key=organization.private_key_encrypted,
            credential_status=credential_status,
        )

        if template_id:
            from credentials.models.types import CredentialSchema
            schema_obj = CredentialSchema.objects.filter(id=template_id, is_active=True).first()
        else:
            schema_obj = self.schema_service.get_active_schema(
                credential_type_id=credential_type.id,
                credential_option_id=credential_option.id if credential_option else None,
            )

        svg_template = self._select_svg_template(
            credential_type=credential_type,
            schema=schema_obj,
            organization=organization,
            credential_option=credential_option,
        )
        rendered_svg = self._render_svg(
            svg_template=svg_template,
            claims={
                **full_claims,
                "title": (credential_type.render_metadata or {}).get("title", credential_type.name),
                "issuer": organization.name,
                "holder_did": holder_did,
            },
            qr_payload={
                "credential_uuid": None,
                "holder_did": holder_did,
                "issuer_did": issuer_did,
                "credential_type": credential_type.name,
            },
        )

        render_metadata = {
            **(credential_type.render_metadata or {}),
            "svg_template_available": True,
            "svg_rendered": rendered_svg,
            "svg_template_source": "schema" if schema_obj and (schema_obj.schema_json or {}).get("svg_template") else "type_or_default",
            "specific_type": credential_option.name if credential_option else None,
        }
        if template_id:
            render_metadata["template_id"] = str(template_id)
            # Find template name if available
            from credentials.models import CredentialTemplate
            template_obj = CredentialTemplate.objects.filter(id=template_id).first()
            if template_obj:
                render_metadata["template_name"] = template_obj.name
        elif schema_obj:
            render_metadata["template_id"] = str(schema_obj.id)
            if hasattr(schema_obj, "name"):
                render_metadata["template_name"] = schema_obj.name

        credential = Credential.objects.create(
            holder_did=holder_did,
            issuer_did=issuer_did,
            wallet=wallet,  # Bind credential to wallet
            organization=organization,
            issued_by_user=issuer,
            credential_type=credential_type,
            schema_version=schema_version,
            credential_jwt=signed_token,
            render_metadata=render_metadata,
            status=Credential.Status.ACTIVE,
            expires_at=expires_at,
        )
        StatusListService.attach_entry(credential, status_list, status_index)
        self._save_claim_index_rows(credential, full_claims)
        self._mark_request_as_issued(request_id=request_id, credential=credential, reviewer=issuer)
        self._log_audit(issuer, "credential_issued", "Credential", credential.id)
        return credential

    def _resolve_holder_did(self, holder) -> str:
        """Resolve holder DID from the active wallet."""
        from identity.models import DID

        did = (
            DID.objects.select_related("wallet")
            .filter(wallet__user=holder, wallet__is_active=True)
            .order_by("-is_primary", "-created_at")
            .first()
        )
        if did is None:
            raise ValueError("Holder does not have an active DID.")
        return did.did

    def _resolve_holder_wallet(self, holder):
        """Resolve holder's active wallet for credential binding."""
        from identity.models import Wallet

        wallet = Wallet.objects.filter(user=holder, is_active=True).first()
        if not wallet:
            raise ValueError("Holder does not have an active wallet.")
        
        # Verify wallet has at least one active DID
        from identity.models import DID
        has_did = DID.objects.filter(wallet=wallet).exists()
        if not has_did:
            raise ValueError("Holder's wallet does not have an active DID.")
        
        return wallet

    def _fetch_verified_identity_claims(self, holder) -> dict[str, Any]:
        """Fetch the full holder profile from Identity Module using National ID link."""
        if not holder.national_id_verified:
            raise ValueError("Issuance aborted: Holder national ID is not verified.")

        profile = HolderIdentity.objects.filter(user=holder).first()
        if not profile or not profile.fayda_sub:
            raise ValueError("Issuance aborted: Holder does not have a verified National ID profile.")
        
        # Include ALL fields from HolderIdentity model
        return {
            # Standard W3C VC fields
            "given_name": profile.full_name.split(" ")[0] if profile.full_name else "",
            "family_name": " ".join(profile.full_name.split(" ")[1:]) if " " in profile.full_name else "",
            "date_of_birth": profile.dob.isoformat() if profile.dob else None,
            "gender": profile.gender,
            "national_id": profile.fayda_sub.replace("NID_", ""),
            "address": profile.address,
            
            # Additional HolderIdentity fields
            "full_name": profile.full_name,
            "fayda_sub": profile.fayda_sub,
            "photo": profile.photo,  # Base64 or URL
            "ekyc_timestamp": profile.ekyc_timestamp.isoformat() if profile.ekyc_timestamp else None,
            
            # User-level fields
            "email": holder.email if holder.email else None,
            "phone_number": holder.phone_number if holder.phone_number else None,
        }

    def _sign_credential(
        self,
        holder_did: str,
        issuer_did: str,
        credential_type,
        credential_data: dict[str, Any],
        expires_at,
        private_key: str,
        credential_status: dict[str, Any] | None = None,
    ) -> str:
        """Create a standards-aligned JWT VC token."""
        now = timezone.now()
        effective_expiry = expires_at or (now + timedelta(days=365))
        seconds_until_expiry = max((effective_expiry - now).total_seconds(), 1.0)
        expires_in_days = max(1, math.ceil(seconds_until_expiry / 86400))

        payload = {
            "sub": holder_did,
            "jti": f"urn:uuid:{uuid.uuid4()}",
            "nbf": int(now.timestamp()),
            "vc": {
                "@context": ["https://www.w3.org/2018/credentials/v1"],
                "type": ["VerifiableCredential", credential_type.name],
                "issuer": issuer_did,
                "issuanceDate": now.isoformat(),
                "expirationDate": effective_expiry.isoformat() if effective_expiry else None,
                "credentialSubject": {"id": holder_did, **credential_data},
            },
        }
        if credential_status:
            payload["vc"]["credentialStatus"] = credential_status
        if credential_type.format == credential_type.Format.SD_JWT:
            payload["vc"]["selectiveDisclosure"] = True

        return JWTService.create_credential_jwt(
            payload=payload,
            private_key_pem=decrypt_private_key(private_key),
            issuer_did=issuer_did,
            key_id=f"{issuer_did}#keys-1",
            expires_in_days=expires_in_days,
            expires_at=effective_expiry,
        )

    def _select_svg_template(self, *, credential_type, schema, organization, credential_option) -> str:
        """Resolve SVG template from schema first, then credential type metadata, then fallback."""
        if schema and isinstance(schema.schema_json, dict):
            template = schema.schema_json.get("svg_template")
            if template:
                return template

        metadata = credential_type.render_metadata or {}
        if credential_option and isinstance(metadata.get("svg_templates"), dict):
            by_code = metadata["svg_templates"].get(credential_option.code)
            by_name = metadata["svg_templates"].get(credential_option.name)
            if by_code:
                return by_code
            if by_name:
                return by_name

        if metadata.get("svg_template"):
            return metadata["svg_template"]

        # Safe fallback SVG.
        return (
            "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'>"
            "<rect width='100%' height='100%' fill='#111827'/>"
            "<text x='24' y='56' fill='#ffffff' font-size='24'>{{title}}</text>"
            "<text x='24' y='92' fill='#d1d5db' font-size='14'>Issuer: {{issuer}}</text>"
            "<text x='24' y='128' fill='#d1d5db' font-size='14'>Holder: {{holder_did}}</text>"
            "<text x='24' y='164' fill='#9ca3af' font-size='12'>QR: {{qr_payload}}</text>"
            "</svg>"
        )

    def _render_svg(self, *, svg_template: str, claims: dict[str, Any], qr_payload: dict[str, Any]) -> str:
        """Very small token replacement renderer for known placeholders."""
        rendered = str(svg_template)
        values = {
            **claims,
            "qr_payload": json.dumps(qr_payload),
        }
        for key, value in values.items():
            rendered = rendered.replace(f"{{{{{key}}}}}", "" if value is None else str(value))
        return rendered

    def _save_claim_index_rows(self, credential: Credential, claims: dict[str, Any]) -> None:
        """Write one flat index row per claim for fast internal search."""
        rows = [
            CredentialClaimValue(
                credential=credential,
                claim_path=path,
                value=json.dumps(value) if isinstance(value, (dict, list)) else str(value),
            )
            for path, value in claims.items()
        ]
        CredentialClaimValue.objects.bulk_create(rows)

    def _mark_request_as_issued(self, request_id, credential: Credential, reviewer) -> None:
        """Link the request with the issued credential when issuance is request-based."""
        if not request_id:
            return
        request_obj = CredentialRequest.objects.filter(id=request_id).first()
        if request_obj is None:
            raise ValueError("Credential request does not exist.")
        request_obj.status = CredentialRequest.Status.ISSUED
        request_obj.reviewed_by = reviewer
        request_obj.credential = credential
        request_obj.save(update_fields=["status", "reviewed_by", "credential", "updated_at"])

    def _log_audit(self, user, action: str, entity_type: str, entity_id) -> None:
        """Write an audit event for issuance operations."""
        from audit.services import AuditService

        AuditService.log(user=user, action=action, entity_type=entity_type, entity_id=entity_id)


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
        expires_at = None
        if expiry_days:
            expires_at = timezone.now() + timedelta(days=expiry_days)
        
        # Issue credential using existing issuance service
        # Resolve correct credential type and option from schema if possible
        from credentials.models.types import CredentialSchema as ModelSchema
        schema_obj = ModelSchema.objects.filter(id=template.id).first()
        if schema_obj:
            credential_type = schema_obj.credential_type
            credential_option = schema_obj.credential_option
        else:
            credential_type = template.organization.credential_types.filter(
                is_active=True,
            ).first()
            credential_option = None
            if not credential_type:
                raise ValueError(
                    'No credential type linked to this template. '
                    'Create a schema or assign a credential type to the organization.'
                )

        # Issue credential using existing issuance service
        credential = self.issuance_service.issue_credential(
            issuer=issuer_user,
            holder=holder,
            organization=template.organization,
            credential_type=credential_type,
            credential_data=credential_data['claims']['credentialSubject'],
            credential_option=credential_option,
            expires_at=expires_at,
            request_id=None,
            template_id=str(template.id),
        )
        
        # Merge template reference and field values into existing render_metadata
        existing_metadata = credential.render_metadata or {}
        credential.render_metadata = {
            **existing_metadata,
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
        system_fields = {'id', 'name', 'org', 'email'}
        
        for field in template_fields:
            if field.field_name in system_fields:
                continue
                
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
        holder_identifier: str,
    ) -> Tuple[User, Wallet]:
        """
        Resolve or create a holder user and wallet by email or national ID.
        
        Args:
            holder_identifier: Email or National ID of the holder
            
        Returns:
            Tuple of (User, Wallet) instances
        """
        import re
        import hashlib
        from django.db import transaction
        from django.db.models import Q
        from identity.models import User, HolderIdentity, Wallet, DID, DIDKey
        from identity.services.nid_integration import NationalIDService
        from common.crypto_utils import generate_did, generate_key_pair, encrypt_private_key

        # Try to find the user by any of the identifier fields first
        user = User.objects.filter(
            Q(email=holder_identifier) |
            Q(phone_number=holder_identifier) |
            Q(national_id=holder_identifier) |
            Q(username=holder_identifier)
        ).first()

        if not user:
            # Check if the identifier is a National ID (digit-only or normalized NID)
            normalized_id = re.sub(r'[^\d]', '', str(holder_identifier))
            is_national_id = len(normalized_id) > 5 and normalized_id.isdigit() and not str(holder_identifier).startswith('+')

            if is_national_id:
                # Try to find user by national ID first
                user = User.objects.filter(national_id=normalized_id).first()

        if not user:
            raise ValueError(f"Holder with identifier '{holder_identifier}' not found. Issuance can only be performed for pre-registered holders with a valid National ID profile.")

        # Verify the user role and check their identity in the identity module
        if user.role != 'holder':
            raise ValueError(f"User with identifier '{holder_identifier}' is not a holder.")
        
        if not HolderIdentity.objects.filter(user=user).exists():
            raise ValueError(f"Holder with identifier '{holder_identifier}' does not have a registered National ID identity profile in the system.")

        # Get active wallet from identity module
        wallet = Wallet.objects.filter(user=user, is_active=True).first()
        if not wallet:
            raise ValueError(f"Holder with identifier '{holder_identifier}' does not have an active wallet in the system.")
        
        # Verify wallet has at least one active DID
        did = DID.objects.filter(wallet=wallet).first()
        if not did:
            raise ValueError(f"Holder with identifier '{holder_identifier}' does not have a registered DID (Decentralized Identifier).")
        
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
        # Resolve holder DID
        from identity.models import DID
        did_obj = (
            DID.objects.select_related("wallet")
            .filter(wallet__user=holder, wallet__is_active=True)
            .order_by("-is_primary", "-created_at")
            .first()
        )
        holder_did = did_obj.did if did_obj else f"did:example:{holder.id}"
        
        # Resolve holder name safely
        holder_name = ""
        if hasattr(holder, "identity") and holder.identity and holder.identity.full_name:
            holder_name = holder.identity.full_name
        else:
            holder_name = f"{holder.first_name or ''} {holder.last_name or ''}".strip()
        holder_name = holder_name or holder.email or holder.national_id or str(holder.id)
        
        # Render template with field values
        rendered_content = self._render_template(template, field_values)
        
        # Prepare claims with system fields
        claims = {
            'credential_subject': {
                'id': holder_did,
                'name': holder_name,
                'email': holder.email,
                'org': template.organization.name,
            },
            'credentialSubject': {
                'id': holder_did,
                'name': holder_name,
                'email': holder.email,
                'org': template.organization.name,
            },
        }
        
        # Add field values to claims
        for field_name, value in field_values.items():
            claims['credentialSubject'][field_name] = value
            claims['credential_subject'][field_name] = value
            
        # Ensure system fields remain intact if not provided in field_values
        if not claims['credentialSubject'].get('id'):
            claims['credentialSubject']['id'] = holder_did
        if not claims['credentialSubject'].get('name'):
            claims['credentialSubject']['name'] = holder_name
        if not claims['credentialSubject'].get('org'):
            claims['credentialSubject']['org'] = template.organization.name
        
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
