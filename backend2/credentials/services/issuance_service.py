"""Simple issuance service with transactional double-write and clear steps."""
from __future__ import annotations

import json
import uuid
from typing import Any

from django.db import transaction
from django.utils import timezone

from common.crypto_utils import decrypt_private_key, sign_data
from credentials.models.credentials import Credential, CredentialClaimValue
from credentials.models.requests import CredentialRequest
from credentials.services.schema_service import SchemaService
from identity.models import HolderIdentity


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
    ) -> Credential:
        """Validate claims, sign credential, and save Credential + claim indexes."""
        if not organization.is_active:
            raise ValueError("Organization is inactive.")
        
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

        # Keep verified national_id visible in all claim sections regardless of client payload shape.
        verified_national_id = str(identity_claims.get("national_id") or "").strip() or None
        if verified_national_id:
            full_claims["national_id"] = verified_national_id
            final_holder_info = {
                **(final_holder_info or {}),
                "national_id": verified_national_id,
            }
            structured_credential_data = {
                **(structured_credential_data or {}),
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
        signed_token = self._sign_credential(
            holder_did=holder_did,
            issuer_did=issuer_did,
            credential_type=credential_type,
            credential_data=structured_claims,
            expires_at=expires_at,
            private_key=organization.private_key_encrypted,
        )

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
    ) -> str:
        """Create a simple signed JWT-like payload supporting JWT-VC and SD-JWT modes."""
        payload = {
            "id": f"urn:uuid:{uuid.uuid4()}",
            "issuer": issuer_did,
            "type": ["VerifiableCredential", credential_type.name],
            "format": credential_type.format,
            "issuanceDate": timezone.now().isoformat(),
            "expirationDate": expires_at.isoformat() if expires_at else None,
            "credentialSubject": {"id": holder_did, **credential_data},
        }
        if credential_type.format == credential_type.Format.SD_JWT:
            payload["selectiveDisclosure"] = True

        signature = sign_data(payload, decrypt_private_key(private_key))
        return json.dumps({"payload": payload, "signature": signature})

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
