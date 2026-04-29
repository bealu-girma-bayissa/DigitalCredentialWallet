from __future__ import annotations

from rest_framework import status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from uuid import UUID

from ..models.types import CredentialType, CredentialSchema, CredentialClaim, CredentialOption
from ..services import SchemaService
from ..serializers import CredentialOptionCreateSerializer
from identity.permissions import IsIssuer
from organizations.models import Organization, OrganizationType


class HolderRequestCatalogView(APIView):
    """Return the exact hierarchy needed for holder request selection."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization_type_filter = request.query_params.get("organization_type")
        organization_id_filter = request.query_params.get("organization_id")

        org_types = OrganizationType.objects.filter(is_active=True).order_by("name")
        organizations = Organization.objects.filter(is_active=True).select_related("organization_type")
        credential_types = CredentialType.objects.filter(is_active=True).select_related(
            "issuing_organization"
        ).prefetch_related("options")

        if organization_type_filter:
            org_types = org_types.filter(name__iexact=organization_type_filter)
            organizations = organizations.filter(organization_type__name__iexact=organization_type_filter)
            credential_types = credential_types.filter(
                allowed_organization_type__in=[organization_type_filter, ""]
            )

        if organization_id_filter:
            normalized_organization_id = self._normalize_uuid_value(organization_id_filter)
            if normalized_organization_id is not None:
                organizations = organizations.filter(id=normalized_organization_id)
                selected_org = organizations.first()
                if selected_org is not None:
                    credential_types = credential_types.filter(
                        allowed_organization_type__in=[selected_org.organization_type.name, ""]
                    ) | credential_types.filter(issuing_organization_id=selected_org.id)

        credential_types = credential_types.distinct().order_by("name")

        credential_type_rows = []
        for credential_type in credential_types:
            credential_type_rows.append(
                {
                    "id": str(credential_type.id),
                    "name": credential_type.name,
                    "description": credential_type.description,
                    "format": credential_type.format,
                    "allowed_organization_type": credential_type.allowed_organization_type,
                    "issuing_organization_id": str(credential_type.issuing_organization_id)
                    if credential_type.issuing_organization_id
                    else None,
                    "options": [
                        {
                            "id": str(option.id),
                            "name": option.name,
                            "code": option.code,
                            "display_order": option.display_order,
                        }
                        for option in credential_type.options.filter(is_active=True)
                    ],
                }
            )

        organization_type_rows = []
        for organization_type in org_types:
            organization_rows = []
            for organization in organizations.filter(organization_type=organization_type).order_by("name"):
                matching_types = [
                    item
                    for item in credential_type_rows
                    if item["allowed_organization_type"] in ("", organization_type.name)
                    or item["issuing_organization_id"] == str(organization.id)
                ]
                organization_rows.append(
                    {
                        "id": str(organization.id),
                        "name": organization.name,
                        "organization_did": organization.organization_did,
                        "credential_types": matching_types,
                    }
                )

            organization_type_rows.append(
                {
                    "id": str(organization_type.id),
                    "name": organization_type.name,
                    "description": organization_type.description,
                    "organizations": organization_rows,
                }
            )

        return Response(
            {
                "organization_types": organization_type_rows,
                "credential_types": credential_type_rows,
            },
            status=status.HTTP_200_OK,
        )

    def _normalize_uuid_value(self, value):
        if value in (None, "", "None"):
            return None
        try:
            return UUID(str(value))
        except (TypeError, ValueError):
            return None


class SchemaDiscoveryView(APIView):
    """Return frontend-ready fields for a specific Schema version."""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        service = SchemaService()
        fields = service.get_fields_for_schema(pk)
        
        if not fields:
            try:
                credential_type = CredentialType.objects.get(id=pk, is_active=True)
                fields = service.get_schema_fields(credential_type)
                schema = service.get_active_schema_obj(credential_type)
                if not fields:
                     return Response({"error": "No active schema found for this type."}, status=status.HTTP_404_NOT_FOUND)
            except CredentialType.DoesNotExist:
                return Response({"error": "Schema or Type not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            schema = CredentialSchema.objects.get(id=pk)
            credential_type = schema.credential_type

        data = {
            "type_name": credential_type.name,
            "type_id": str(credential_type.id),
            "schema_id": str(schema.id) if schema else None,
            "schema_version": schema.version if schema else None,
            "fields": fields,
            "svg_template_available": bool(
                (schema.schema_json or {}).get("svg_template")
                or (credential_type.render_metadata or {}).get("svg_template")
                or (credential_type.render_metadata or {}).get("svg_templates")
            ) if schema else False,
        }
        return Response(data, status=status.HTTP_200_OK)


class TemplateDiscoveryByNameView(APIView):
    """List all available templates for a given credential type name."""
    permission_classes = [IsAuthenticated]

    def get(self, request, name):
        service = SchemaService()
        organization_type = request.query_params.get("organization_type")
        organization_id = request.query_params.get("organization_id")
        specific_type = request.query_params.get("specific_type")

        templates = service.list_templates_by_type_name(name)
        if organization_type:
            organization_type_lower = organization_type.lower()
            templates = [
                item
                for item in templates
                if (item.get("organization_type") or "").lower() in ("", organization_type_lower)
            ]

        if specific_type:
            specific_lower = specific_type.lower()
            templates = [
                item
                for item in templates
                if (item.get("option_name") or "").lower() == specific_lower
                or (item.get("option_name") or "").lower().find(specific_lower) != -1
            ]

        if organization_id:
            templates = [
                item
                for item in templates
                if item.get("organization_id") in (None, organization_id)
            ]
        
        if not templates:
            return Response(
                {"error": f"No templates found for credential type '{name}'."},
                status=status.HTTP_404_NOT_FOUND
            )
            
        return Response({
            "type_name": name,
            "templates": templates
        }, status=status.HTTP_200_OK)


class CredentialSchemaListCreateView(APIView):
    """List active schema versions or create a new one."""
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsIssuer()]
        return [IsAuthenticated()]

    def get(self, request):
        credential_type_id = request.query_params.get("credential_type_id") or request.query_params.get("type_id")
        credential_option_id = request.query_params.get("credential_option_id") or request.query_params.get("option_id")
        organization_id = request.query_params.get("organization_id")
        
        queryset = CredentialSchema.objects.select_related("credential_type", "credential_option").filter(is_active=True)
        
        if credential_type_id:
            queryset = queryset.filter(credential_type_id=credential_type_id)
        if credential_option_id:
            queryset = queryset.filter(credential_option_id=credential_option_id)
        if organization_id:
            queryset = queryset.filter(schema_json__organization_id=str(organization_id))

        data = [
            {
                "id": str(s.id),
                "organization_id": (s.schema_json or {}).get("organization_id"),
                "type_id": str(s.credential_type.id),
                "option_id": str(s.credential_option_id) if s.credential_option_id else None,
                "name": (s.schema_json or {}).get("template_name"),
                "version": (s.schema_json or {}).get("template_version") or f"v{s.version}",
                "schema": s.schema_json,
                "svg_template": (s.schema_json or {}).get("svg_template"),
                "qr_config": (s.schema_json or {}).get("qr_config"),
                "is_active": s.is_active,
                "created_at": s.created_at,
            }
            for s in queryset
        ]
        return Response(data)

    def post(self, request):
        credential_type_id = request.data.get("credential_type_id") or request.data.get("type_id")
        credential_option_id = request.data.get("credential_option_id") or request.data.get("option_id")
        organization_id = request.data.get("organization_id")
        schema_json = request.data.get("schema_json") or request.data.get("schema")
        template_name = request.data.get("name")
        template_version = request.data.get("version")
        svg_template = request.data.get("svg_template")
        qr_config = request.data.get("qr_config")
        is_active = request.data.get("is_active", True)

        if not credential_type_id or not schema_json or not organization_id:
            return Response(
                {"error": "organization_id, type_id/credential_type_id and schema/schema_json are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not isinstance(schema_json, dict):
            return Response({"error": "schema must be a JSON object."}, status=status.HTTP_400_BAD_REQUEST)

        schema_payload = dict(schema_json)
        schema_payload["organization_id"] = str(organization_id)
        if template_name:
            schema_payload["template_name"] = template_name
        if template_version:
            schema_payload["template_version"] = template_version
        if svg_template:
            schema_payload["svg_template"] = svg_template
        if qr_config is not None:
            schema_payload["qr_config"] = qr_config

        try:
            credential_type = CredentialType.objects.get(id=credential_type_id)
        except CredentialType.DoesNotExist:
            return Response(
                {"error": "Credential type not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        service = SchemaService()
        if credential_option_id:
            try:
                credential_option = CredentialOption.objects.get(
                    id=credential_option_id,
                    credential_type=credential_type,
                    is_active=True,
                )
                organization = Organization.objects.get(id=organization_id, is_active=True)
            except (CredentialOption.DoesNotExist, Organization.DoesNotExist):
                return Response(
                    {"error": "Invalid credential_option_id or organization_id."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            try:
                schema = service.create_schema_version_for_option(
                    creator=request.user,
                    organization=organization,
                    credential_type=credential_type,
                    credential_option=credential_option,
                    schema_json=schema_payload,
                )
            except ValueError as exc:
                return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        else:
            schema = service.create_schema_version(credential_type, schema_payload)

        if not is_active:
            schema.is_active = False
            schema.save(update_fields=["is_active"])

        from audit.services import AuditService
        AuditService.log(
            user=request.user,
            action="credential_schema_created",
            entity_type="CredentialSchema",
            entity_id=schema.id,
        )

        return Response(
            {
                "id": str(schema.id),
                "organization_id": (schema.schema_json or {}).get("organization_id"),
                "type_id": str(schema.credential_type.id),
                "option_id": str(schema.credential_option_id) if schema.credential_option_id else None,
                "name": (schema.schema_json or {}).get("template_name"),
                "version": (schema.schema_json or {}).get("template_version") or f"v{schema.version}",
                "schema": schema.schema_json,
                "svg_template": (schema.schema_json or {}).get("svg_template"),
                "qr_config": (schema.schema_json or {}).get("qr_config"),
                "is_active": schema.is_active,
                "created_at": schema.created_at,
            },
            status=status.HTTP_201_CREATED,
        )


class CredentialClaimListCreateView(APIView):
    """List claim definitions or create a new claim definition."""
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsIssuer()]
        return [IsAuthenticated()]

    def get(self, request):
        credential_type_id = request.query_params.get("credential_type_id")
        queryset = CredentialClaim.objects.select_related("schema", "schema__credential_type").all()
        if credential_type_id:
            queryset = queryset.filter(schema__credential_type_id=credential_type_id)

        data = [{
            "id": str(c.id),
            "schema_id": str(c.schema.id),
            "credential_type_id": str(c.schema.credential_type.id),
            "credential_type_name": c.schema.credential_type.name,
            "field_name": c.field_name,
            "label": c.label,
            "type": c.type,
            "is_required": c.is_required,
            "display_order": c.display_order,
            "render_hint": c.render_hint,
            "description": c.description,
        } for c in queryset]
        return Response(data)

    def post(self, request):
        schema_id = request.data.get("schema_id")
        field_name = request.data.get("field_name")
        label = request.data.get("label", "")
        field_type = request.data.get("type", "text")
        is_required = request.data.get("is_required", False)
        display_order = request.data.get("display_order", 0)
        render_hint = request.data.get("render_hint", {})
        description = request.data.get("description", "")

        if not schema_id or not field_name:
            return Response(
                {"error": "schema_id and field_name are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            schema = CredentialSchema.objects.get(id=schema_id)
        except CredentialSchema.DoesNotExist:
            return Response(
                {"error": "Schema not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        claim = CredentialClaim.objects.create(
            schema=schema,
            field_name=field_name,
            label=label,
            type=field_type,
            is_required=is_required,
            display_order=display_order,
            render_hint=render_hint,
            description=description,
        )

        from audit.services import AuditService
        AuditService.log(
            user=request.user,
            action="credential_claim_created",
            entity_type="CredentialClaim",
            entity_id=claim.id,
        )

        return Response(
            {
                "id": str(claim.id),
                "schema_id": str(claim.schema.id),
                "credential_type_id": str(claim.schema.credential_type.id),
                "credential_type_name": claim.schema.credential_type.name,
                "field_name": claim.field_name,
                "label": claim.label,
                "type": claim.type,
                "is_required": claim.is_required,
                "display_order": claim.display_order,
                "render_hint": claim.render_hint,
                "description": claim.description,
            },
            status=status.HTTP_201_CREATED,
        )


class CredentialOptionListCreateView(APIView):
    """List issuer options or create a new option under an admin credential type."""
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsIssuer()]
        return [IsAuthenticated()]

    def get(self, request, *args, **kwargs):
        credential_type_id = kwargs.get("type_id") or request.query_params.get("credential_type_id") or request.query_params.get("type_id")
        queryset = CredentialOption.objects.filter(is_active=True).select_related("credential_type")
        if credential_type_id:
            queryset = queryset.filter(credential_type_id=credential_type_id)

        data = [
            {
                "id": str(opt.id),
                "credential_type_id": str(opt.credential_type_id),
                "credential_type_name": opt.credential_type.name,
                "name": opt.name,
                "code": opt.code,
                "display_order": opt.display_order,
                "is_active": opt.is_active,
            }
            for opt in queryset
        ]
        return Response(data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        payload = request.data.copy()
        if kwargs.get("type_id") and not payload.get("credential_type_id"):
            payload["credential_type_id"] = kwargs.get("type_id")
        if payload.get("type_id") and not payload.get("credential_type_id"):
            payload["credential_type_id"] = payload.get("type_id")
        if payload.get("name") and not payload.get("code"):
            payload["code"] = str(payload.get("name")).upper().replace(" ", "_")

        from organizations.models import OrganizationMember
        if not payload.get("organization_id"):
            membership = OrganizationMember.objects.filter(
                user=request.user,
                is_active=True,
            ).select_related("organization").first()
            if membership is not None:
                payload["organization_id"] = str(membership.organization_id)

        serializer = CredentialOptionCreateSerializer(data=payload)
        serializer.is_valid(raise_exception=True)

        try:
            organization = Organization.objects.get(
                id=serializer.validated_data["organization_id"],
                is_active=True,
            )
            credential_type = CredentialType.objects.get(
                id=serializer.validated_data["credential_type_id"],
                is_active=True,
            )
        except (Organization.DoesNotExist, CredentialType.DoesNotExist):
            return Response(
                {"error": "Organization or credential type not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            option = SchemaService().create_option(
                creator=request.user,
                organization=organization,
                credential_type=credential_type,
                name=serializer.validated_data["name"],
                code=serializer.validated_data["code"],
                display_order=serializer.validated_data.get("display_order", 0),
            )
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        from audit.services import AuditService
        AuditService.log(
            user=request.user,
            action="credential_option_created",
            entity_type="CredentialOption",
            entity_id=option.id,
        )

        return Response(
            {
                "id": str(option.id),
                "credential_type_id": str(option.credential_type_id),
                "credential_type_name": option.credential_type.name,
                "name": option.name,
                "code": option.code,
                "display_order": option.display_order,
                "is_active": option.is_active,
            },
            status=status.HTTP_201_CREATED,
        )


class CredentialOptionDetailView(APIView):
    """Retrieve, update, or soft-delete one credential option."""
    permission_classes = [IsAuthenticated, IsIssuer]

    def get(self, request, option_id):
        option = CredentialOption.objects.select_related("credential_type").filter(id=option_id).first()
        if option is None:
            return Response({"error": "Credential option not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(
            {
                "id": str(option.id),
                "credential_type_id": str(option.credential_type_id),
                "name": option.name,
                "code": option.code,
                "display_order": option.display_order,
                "is_active": option.is_active,
            },
            status=status.HTTP_200_OK,
        )

    def put(self, request, option_id):
        option = CredentialOption.objects.filter(id=option_id, is_active=True).first()
        if option is None:
            return Response({"error": "Credential option not found."}, status=status.HTTP_404_NOT_FOUND)

        option.name = request.data.get("name", option.name)
        option.code = request.data.get("code", option.code)
        option.display_order = request.data.get("display_order", option.display_order)
        option.save(update_fields=["name", "code", "display_order"])

        return Response(
            {
                "id": str(option.id),
                "credential_type_id": str(option.credential_type_id),
                "name": option.name,
                "code": option.code,
                "display_order": option.display_order,
                "is_active": option.is_active,
            },
            status=status.HTTP_200_OK,
        )

    def delete(self, request, option_id):
        option = CredentialOption.objects.filter(id=option_id, is_active=True).first()
        if option is None:
            return Response({"error": "Credential option not found."}, status=status.HTTP_404_NOT_FOUND)
        option.is_active = False
        option.save(update_fields=["is_active"])
        return Response({"message": "Credential option deleted."}, status=status.HTTP_200_OK)


class TemplateDetailView(APIView):
    """Retrieve, update, or soft-delete one template (CredentialSchema)."""
    permission_classes = [IsAuthenticated, IsIssuer]

    def get(self, request, template_id):
        template = CredentialSchema.objects.select_related("credential_type", "credential_option").filter(id=template_id).first()
        if template is None:
            return Response({"error": "Template not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(self._serialize_template(template), status=status.HTTP_200_OK)

    def put(self, request, template_id):
        template = CredentialSchema.objects.select_related("credential_type", "credential_option").filter(id=template_id).first()
        if template is None:
            return Response({"error": "Template not found."}, status=status.HTTP_404_NOT_FOUND)

        schema_json = request.data.get("schema") or request.data.get("schema_json") or {}
        if not isinstance(schema_json, dict):
            return Response({"error": "schema must be a JSON object."}, status=status.HTTP_400_BAD_REQUEST)

        payload = dict(schema_json)
        payload["organization_id"] = str(
            request.data.get("organization_id") or payload.get("organization_id") or template.schema_json.get("organization_id", "")
        )
        if request.data.get("name"):
            payload["template_name"] = request.data.get("name")
        if request.data.get("version"):
            payload["template_version"] = request.data.get("version")
        if request.data.get("svg_template"):
            payload["svg_template"] = request.data.get("svg_template")
        if "qr_config" in request.data:
            payload["qr_config"] = request.data.get("qr_config")

        new_template = SchemaService().create_schema_version(
            credential_type=template.credential_type,
            schema_json=payload,
            credential_option_id=template.credential_option_id,
        )
        return Response(self._serialize_template(new_template), status=status.HTTP_200_OK)

    def delete(self, request, template_id):
        from credentials.models.credentials import Credential

        template = CredentialSchema.objects.filter(id=template_id).first()
        if template is None:
            return Response({"error": "Template not found."}, status=status.HTTP_404_NOT_FOUND)

        is_used = Credential.objects.filter(
            credential_type=template.credential_type,
            schema_version=template.version,
        ).exists()
        if is_used:
            return Response(
                {"error": "Template cannot be deleted because it has been used in issued credentials."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        template.delete()
        return Response({"message": "Template deleted."}, status=status.HTTP_200_OK)

    def _serialize_template(self, template: CredentialSchema) -> dict:
        return {
            "id": str(template.id),
            "organization_id": (template.schema_json or {}).get("organization_id"),
            "type_id": str(template.credential_type_id),
            "option_id": str(template.credential_option_id) if template.credential_option_id else None,
            "name": (template.schema_json or {}).get("template_name"),
            "version": (template.schema_json or {}).get("template_version") or f"v{template.version}",
            "schema": (template.schema_json or {}),
            "svg_template": (template.schema_json or {}).get("svg_template"),
            "qr_config": (template.schema_json or {}).get("qr_config"),
            "is_active": template.is_active,
        }


class TemplateStatusView(APIView):
    """Activate or deactivate one template."""
    permission_classes = [IsAuthenticated, IsIssuer]

    def patch(self, request, template_id):
        template = CredentialSchema.objects.filter(id=template_id).first()
        if template is None:
            return Response({"error": "Template not found."}, status=status.HTTP_404_NOT_FOUND)

        if "is_active" not in request.data:
            return Response({"error": "is_active is required."}, status=status.HTTP_400_BAD_REQUEST)

        template.is_active = bool(request.data.get("is_active"))
        template.save(update_fields=["is_active"])
        return Response(
            {
                "template_id": str(template.id),
                "is_active": template.is_active,
            },
            status=status.HTTP_200_OK,
        )
