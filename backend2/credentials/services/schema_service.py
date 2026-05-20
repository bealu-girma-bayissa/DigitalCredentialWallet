"""Simple schema service used by issuance and frontend form builders."""
from __future__ import annotations

from typing import Any
import uuid

from django.db import transaction

from credentials.models.types import (
    CredentialClaim, 
    CredentialSchema, 
    CredentialType,
    CredentialOption
)


class SchemaService:
    """Provides schema lookup, field discovery, and claim validation."""

    @transaction.atomic
    def create_credential_type(
        self,
        creator,
        name: str,
        description: str,
        schema: dict[str, Any],
        allowed_organization_type: str = "",
        version: int = 1,
        source: str = CredentialType.Source.ADMIN,
        issuing_organization=None,
    ) -> CredentialType:
        """Create a credential type and its first schema version together."""
        credential_type = CredentialType.objects.create(
            name=name,
            version=version,
            description=description,
            allowed_organization_type=allowed_organization_type,
            created_by=creator,
            issuing_organization=issuing_organization,
            is_active=True,
            source=source,
        )
        CredentialSchema.objects.create(
            credential_type=credential_type,
            schema_json=schema,
            version=version,
            is_active=True,
        )
        return credential_type

    def get_active_schema(
        self, 
        credential_type_id: str | uuid.UUID, 
        credential_option_id: str | uuid.UUID | None = None
    ) -> CredentialSchema | None:
        """
        Return the latest active schema for a credential type and its selected variant (option).
        If an option is provided, it must match the schema's credential_option link.
        """
        filters = {
            "credential_type_id": credential_type_id,
            "is_active": True,
            "credential_option_id": credential_option_id
        }
        return CredentialSchema.objects.filter(**filters).order_by("-version").first()

    def get_active_schema_obj(self, credential_type: CredentialType) -> CredentialSchema | None:
        """Helper to get active schema for a type object using its ID."""
        return self.get_active_schema(credential_type.id)

    def list_templates_by_type_name(self, type_name: str) -> list[dict[str, Any]]:
        """
        List all available templates (schema versions) for a high-level credential type name.
        Allows holders to discover available 'formats' or 'templates' for a generic type.
        """
        schemas = CredentialSchema.objects.filter(
            credential_type__name__iexact=type_name,
            is_active=True
        ).select_related("credential_type")

        return [
            {
                "schema_id": str(schema.id),
                "type_id": str(schema.credential_type.id),
                "type_name": schema.credential_type.name,
                "version": schema.version,
                "description": schema.credential_type.description,
                "organization_type": schema.credential_type.allowed_organization_type,
                "format": schema.credential_type.format,
                "credential_option_id": str(schema.credential_option_id) if schema.credential_option_id else None,
                "option_name": schema.credential_option.name if schema.credential_option else None,
                "organization_id": (schema.schema_json or {}).get("organization_id"),
                "svg_template_available": bool(
                    (schema.schema_json or {}).get("svg_template")
                    or (schema.credential_type.render_metadata or {}).get("svg_template")
                    or (schema.credential_type.render_metadata or {}).get("svg_templates")
                ),
                "created_at": schema.created_at,
            }
            for schema in schemas
        ]

    def list_templates_for_discovery(
        self,
        *,
        organization_type: str | None = None,
        organization_id: str | uuid.UUID | None = None,
        credential_type_name: str | None = None,
        specific_type: str | None = None,
    ) -> list[dict[str, Any]]:
        """Discovery list for holder flows with optional filters and SVG metadata."""
        queryset = CredentialSchema.objects.filter(is_active=True).select_related(
            "credential_type",
            "credential_option",
        )

        if credential_type_name:
            queryset = queryset.filter(credential_type__name__icontains=credential_type_name)

        if organization_type:
            queryset = queryset.filter(
                credential_type__allowed_organization_type__in=[organization_type, ""]
            )

        if specific_type:
            queryset = queryset.filter(
                credential_option__name__icontains=specific_type,
            ) | queryset.filter(
                credential_option__code__iexact=specific_type,
            )

        if organization_id:
            # Optional soft mapping through schema metadata; keeps DB unchanged.
            queryset = queryset.filter(
                schema_json__organization_id__in=[str(organization_id), None]
            )

        items = []
        for schema in queryset.order_by("credential_type__name", "-version"):
            fields = self.get_fields_for_schema(schema.id)
            items.append(
                {
                    "schema_id": str(schema.id),
                    "schema_version": schema.version,
                    "organization_type": schema.credential_type.allowed_organization_type,
                    "credential_type_id": str(schema.credential_type.id),
                    "credential_type": schema.credential_type.name,
                    "specific_type": schema.credential_option.name if schema.credential_option else None,
                    "credential_option_id": str(schema.credential_option_id) if schema.credential_option_id else None,
                    "format": schema.credential_type.format,
                    "svg_template_available": bool(
                        (schema.schema_json or {}).get("svg_template")
                        or (schema.credential_type.render_metadata or {}).get("svg_template")
                        or (schema.credential_type.render_metadata or {}).get("svg_templates")
                    ),
                    "fields": fields,
                }
            )
        return items

    def get_fields_for_schema(self, schema_id: str | uuid.UUID) -> list[dict[str, Any]]:
        """Return frontend-ready fields for a specific schema ID."""
        try:
            schema = CredentialSchema.objects.get(id=schema_id)
        except CredentialSchema.DoesNotExist:
            return []

        claims = CredentialClaim.objects.filter(schema=schema).order_by("display_order")
        if claims.exists():
            return [
                {
                    "field_name": claim.field_name,
                    "name": claim.field_name,
                    "label": claim.label or claim.field_name,
                    "type": claim.type,
                    "is_required": claim.is_required,
                    "required": claim.is_required,
                    "display_order": claim.display_order,
                    "render_hint": claim.render_hint,
                }
                for claim in claims
            ]

        # Fallback to JSON schema parsing if no explicit Claim models exist
        schema_json_fields = schema.schema_json.get("fields", [])
        return [
            {
                "field_name": field.get("field_name") or field.get("name"),
                "name": field.get("field_name") or field.get("name"),
                "label": field.get("label") or field.get("name", ""),
                "type": field.get("type", "text"),
                "is_required": bool(field.get("is_required") or field.get("required")),
                "required": bool(field.get("is_required") or field.get("required")),
                "display_order": field.get("display_order", 0),
                "render_hint": field.get("render_hint", {}),
            }
            for field in schema_json_fields
            if field.get("field_name") or field.get("name")
        ]

    def get_schema_fields(self, credential_type: CredentialType) -> list[dict[str, Any]]:
        """Return frontend-ready fields with friendly labels and display order."""
        schema = self.get_active_schema_obj(credential_type)
        if schema is None:
            return []

        claims = CredentialClaim.objects.filter(schema=schema).order_by("display_order")
        if claims.exists():
            return [
                {
                    "field_name": claim.field_name,
                    "name": claim.field_name,
                    "label": claim.label or claim.field_name,
                    "type": claim.type,
                    "is_required": claim.is_required,
                    "required": claim.is_required,
                    "display_order": claim.display_order,
                    "render_hint": claim.render_hint,
                }
                for claim in claims
            ]

        # Fallback for schemas that still only define JSON fields.
        schema_json_fields = schema.schema_json.get("fields", [])
        return [
            {
                "field_name": field.get("field_name") or field.get("name"),
                "name": field.get("field_name") or field.get("name"),
                "label": field.get("label") or field.get("name", ""),
                "type": field.get("type", "text"),
                "is_required": bool(field.get("is_required") or field.get("required")),
                "required": bool(field.get("is_required") or field.get("required")),
                "display_order": field.get("display_order", 0),
                "render_hint": field.get("render_hint", {}),
            }
            for field in schema_json_fields
            if field.get("field_name") or field.get("name")
        ]

    def validate_claims(
        self, 
        credential_type_id: str | uuid.UUID, 
        claims: dict[str, Any], 
        credential_option_id: str | uuid.UUID | None = None
    ) -> tuple[bool, list[str], int]:
        """Validate request claims against active template for the selected variant."""
        errors: list[str] = []
        schema = self.get_active_schema(credential_type_id, credential_option_id)
        if not schema:
            return False, ["No active schema found for this type/option combination."], 1

        schema_version = schema.version
        
        # Use existing field lookup logic
        expected_fields = self.get_fields_for_schema(schema.id)
        if not expected_fields:
            return True, [], schema_version

        for field in expected_fields:
            field_name = field["field_name"]
            required = field["is_required"]
            field_type = field["type"]
            value = claims.get(field_name)

            if required and value in (None, ""):
                errors.append(f"Missing required field: {field_name}")
                continue
            if value is None:
                continue
                
            # Type validation
            if field_type == "number" and not isinstance(value, (int, float)):
                errors.append(f"Field '{field_name}' must be a number")
            if field_type == "boolean" and not isinstance(value, bool):
                errors.append(f"Field '{field_name}' must be true/false")

        return len(errors) == 0, errors, schema_version

    @transaction.atomic
    def create_schema_version(
        self, 
        credential_type: CredentialType, 
        schema_json: dict[str, Any],
        credential_option_id: uuid.UUID | None = None
    ) -> CredentialSchema:
        """
        Create a new active schema version and deactivate old active schema for the same option/global.
        If credential_option_id is provided, it updates only for that specific variant.
        """
        # 1. Deactivate old active schema within this scope (Global OR specific Option)
        CredentialSchema.objects.filter(
            credential_type=credential_type, 
            credential_option_id=credential_option_id,
            is_active=True
        ).update(is_active=False)

        # 2. Derive next version number across ALL schemas for this type
        latest = CredentialSchema.objects.filter(
            credential_type=credential_type
        ).order_by("-version").first()
        new_version = latest.version + 1 if latest else 1

        # 3. Handle Claim record creation from JSON if 'fields' key exists
        schema = CredentialSchema.objects.create(
            credential_type=credential_type,
            credential_option_id=credential_option_id,
            schema_json=schema_json,
            version=new_version,
            is_active=True,
        )

        fields = schema_json.get("fields", [])
        if isinstance(fields, list):
            for i, field in enumerate(fields):
                CredentialClaim.objects.create(
                    schema=schema,
                    field_name=field.get("field_name") or field.get("name"),
                    label=field.get("label", ""),
                    type=field.get("type", "text"),
                    is_required=bool(field.get("required") or field.get("is_required")),
                    display_order=field.get("display_order", i),
                    render_hint=field.get("render_hint", {}),
                    description=field.get("description", ""),
                )
        return schema

    @transaction.atomic
    def create_option(
        self,
        *,
        creator,
        organization,
        credential_type: CredentialType,
        name: str,
        code: str,
        display_order: int = 0,
    ) -> CredentialOption:
        """Create an option under a credential type for an authorized issuer org member."""
        from organizations.models import OrganizationMember

        if credential_type.allowed_organization_type and credential_type.allowed_organization_type.strip():
            current_org_type = organization.organization_type.name
            if current_org_type != credential_type.allowed_organization_type.strip():
                raise ValueError(
                    "Organization type is not allowed for this credential type."
                )

        is_member = OrganizationMember.objects.filter(
            user=creator,
            organization=organization,
            is_active=True,
        ).exists()
        if not is_member:
            raise ValueError("Issuer is not an active member of the target organization.")

        existing = CredentialOption.objects.filter(
            credential_type=credential_type,
            code=code,
        ).first()
        if existing:
            raise ValueError("Option code already exists for this credential type.")

        return CredentialOption.objects.create(
            credential_type=credential_type,
            name=name,
            code=code,
            display_order=display_order,
            is_active=True,
        )

    @transaction.atomic
    def create_schema_version_for_option(
        self,
        *,
        creator,
        organization,
        credential_type: CredentialType,
        credential_option: CredentialOption,
        schema_json: dict[str, Any],
    ) -> CredentialSchema:
        """Create an active schema version scoped to an issuer option."""
        from organizations.models import OrganizationMember

        if credential_option.credential_type_id != credential_type.id:
            raise ValueError("Credential option does not belong to the provided credential type.")

        is_member = OrganizationMember.objects.filter(
            user=creator,
            organization=organization,
            is_active=True,
        ).exists()
        if not is_member:
            raise ValueError("Issuer is not an active member of the target organization.")

        CredentialSchema.objects.filter(
            credential_type=credential_type,
            credential_option=credential_option,
            is_active=True,
        ).update(is_active=False)

        # Version must be unique per credential_type (model unique_together).
        latest = CredentialSchema.objects.filter(
            credential_type=credential_type,
        ).order_by("-version").first()
        new_version = latest.version + 1 if latest else 1

        return CredentialSchema.objects.create(
            credential_type=credential_type,
            credential_option=credential_option,
            schema_json=schema_json,
            version=new_version,
            is_active=True,
        )
