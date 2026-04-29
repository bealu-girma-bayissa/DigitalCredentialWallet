from __future__ import annotations

from django.db import models
from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from uuid import UUID

from ..models.types import CredentialType
from ..serializers import (
    CredentialTypeSerializer,
    CredentialTypeCreateSerializer,
    CredentialTypeUpdateSerializer,
)
from ..services import SchemaService
from identity.permissions import IsAdmin, IsIssuer


class CredentialTypeListCreateView(generics.ListCreateAPIView):
    """
    GET  — list all active credential types (any authenticated user).
    POST — create a new type; admin or issuer.
    """
    serializer_class = CredentialTypeSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsIssuer()]
        return [IsAuthenticated()]

    def get_queryset(self):
        queryset = CredentialType.objects.filter(is_active=True)
        
        # If user is an issuer, filter by their organization
        if self.request.user.role == 'issuer':
            from organizations.models import OrganizationMember
            membership = OrganizationMember.objects.select_related(
                'organization', 'organization__organization_type'
            ).filter(user=self.request.user, is_active=True).first()
            
            if membership and membership.organization:
                org = membership.organization
                org_type_name = org.organization_type.name if org.organization_type else ""
                
                # Show credential types that:
                # 1. Match the issuer's org type (or have no restriction)
                # 2. OR were created by the issuer's organization
                queryset = queryset.filter(
                    models.Q(allowed_organization_type__in=[org_type_name, ""]) |
                    models.Q(issuing_organization=org)
                ).distinct()
        else:
            # For non-issuers, allow filtering by organization_type parameter
            org_type_name = self.request.query_params.get("organization_type")
            if org_type_name:
                queryset = queryset.filter(allowed_organization_type__in=[org_type_name, ""])
        
        return queryset

    def create(self, request, *args, **kwargs):
        if not (IsAdmin().has_permission(request, self) or IsIssuer().has_permission(request, self)):
            return Response({"error": "Only admin or issuer can create credential types."}, status=status.HTTP_403_FORBIDDEN)

        payload = request.data.copy()

        # API alias support: allowed_org_types (list) -> allowed_organization_type (string)
        allowed_org_types = payload.get("allowed_org_types")
        if isinstance(allowed_org_types, list) and allowed_org_types:
            payload["allowed_organization_type"] = str(allowed_org_types[0])

        # API alias support: "SD-JWT"/"JWT-VC" -> model enum values
        format_value = str(payload.get("format", "")).strip().upper()
        if format_value == "SD-JWT":
            payload["format"] = CredentialType.Format.SD_JWT
        elif format_value in ("JWT-VC", "JWT_VC", "JWTVC"):
            payload["format"] = CredentialType.Format.JWT_VC

        if "schema_json" not in payload:
            payload["schema_json"] = {"fields": []}

        serializer = CredentialTypeCreateSerializer(data=payload)
        serializer.is_valid(raise_exception=True)

        source = CredentialType.Source.ADMIN
        issuing_organization = None
        allowed_organization_type = serializer.validated_data.get("allowed_organization_type", "")

        if request.user.role == "issuer":
            from organizations.models import Organization, OrganizationMember

            source = CredentialType.Source.ISSUER
            organization_id = serializer.validated_data.get("organization_id")
            normalized_organization_id = self._normalize_uuid_value(organization_id)
            if organization_id and normalized_organization_id is None:
                return Response(
                    {"error": "organization_id must be a valid UUID."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            membership_qs = OrganizationMember.objects.select_related(
                "organization", "organization__organization_type"
            ).filter(
                user=request.user,
                is_active=True,
            )

            if normalized_organization_id:
                membership_qs = membership_qs.filter(organization_id=normalized_organization_id)

            membership = membership_qs.first()
            if membership is None:
                return Response(
                    {"error": "Issuer must be an active member of the target organization."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            issuing_organization = membership.organization

            # If no allowed_organization_type specified, default to issuer's org type
            if not allowed_organization_type:
                allowed_organization_type = issuing_organization.organization_type.name
            # If a specific allowed_organization_type is set, verify it matches issuer's org type
            # This ensures issuers can only create credential types for their own organization type
            elif allowed_organization_type != issuing_organization.organization_type.name:
                return Response(
                    {
                        "error": "allowed_organization_type must match the issuer's organization type.",
                        "issuer_organization_type": issuing_organization.organization_type.name,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        service = SchemaService()
        credential_type = service.create_credential_type(
            creator=request.user,
            name=serializer.validated_data["name"],
            description=serializer.validated_data.get("description", ""),
            schema=serializer.validated_data["schema_json"],
            allowed_organization_type=allowed_organization_type,
            version=1,
            source=source,
            issuing_organization=issuing_organization,
        )
        if "format" in serializer.validated_data:
            credential_type.format = serializer.validated_data["format"]
        if "render_metadata" in serializer.validated_data:
            credential_type.render_metadata = serializer.validated_data["render_metadata"]
        credential_type.save(update_fields=["format", "render_metadata", "updated_at"])
        return Response(
            CredentialTypeSerializer(credential_type).data,
            status=status.HTTP_201_CREATED,
        )

    def _normalize_uuid_value(self, value):
        if value in (None, ""):
            return None
        try:
            return UUID(str(value))
        except (TypeError, ValueError):
            return None


class CredentialTypeDetailView(APIView):
    """
    GET    — retrieve a single credential type.
    PUT    — full update (issuer/admin only).
    PATCH  — partial update (issuer/admin only).
    DELETE — soft-delete (issuer/admin only).
    """
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH", "DELETE"):
            return [IsAuthenticated(), IsIssuer()]
        return [IsAuthenticated()]

    def _get_object(self, pk):
        try:
            return CredentialType.objects.get(id=pk, is_active=True)
        except CredentialType.DoesNotExist:
            return None

    def _normalize_payload(self, payload):
        data = payload.copy()
        allowed_org_types = data.get("allowed_org_types")
        if isinstance(allowed_org_types, list) and allowed_org_types:
            data["allowed_organization_type"] = str(allowed_org_types[0])

        format_value = str(data.get("format", "")).strip().upper()
        if format_value == "SD-JWT":
            data["format"] = CredentialType.Format.SD_JWT
        elif format_value in ("JWT-VC", "JWT_VC", "JWTVC"):
            data["format"] = CredentialType.Format.JWT_VC
        return data

    def _enforce_update_permission(self, request):
        if IsAdmin().has_permission(request, self) or IsIssuer().has_permission(request, self):
            return None
        return Response({"error": "Only admin or issuer can modify credential types."}, status=status.HTTP_403_FORBIDDEN)

    def _enforce_allowed_org_type_match(self, request, allowed_organization_type):
        if IsAdmin().has_permission(request, self):
            return None
        if request.user.role == "issuer" and allowed_organization_type:
            from organizations.models import OrganizationMember
            membership = OrganizationMember.objects.select_related(
                "organization", "organization__organization_type"
            ).filter(user=request.user, is_active=True).first()
            if membership and membership.organization.organization_type.name != allowed_organization_type:
                return Response(
                    {
                        "error": "allowed_organization_type must match the issuer's organization type.",
                        "issuer_organization_type": membership.organization.organization_type.name,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
        return None

    def get(self, request, pk):
        obj = self._get_object(pk)
        if obj is None:
            return Response({"error": "Credential type not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(CredentialTypeSerializer(obj).data)

    def put(self, request, pk):
        obj = self._get_object(pk)
        if obj is None:
            return Response({"error": "Credential type not found."}, status=status.HTTP_404_NOT_FOUND)

        denied = self._enforce_update_permission(request)
        if denied:
            return denied

        payload = self._normalize_payload(request.data)

        serializer = CredentialTypeUpdateSerializer(data=payload)
        serializer.is_valid(raise_exception=True)
        d = serializer.validated_data

        denied = self._enforce_allowed_org_type_match(request, d.get("allowed_organization_type", obj.allowed_organization_type))
        if denied:
            return denied

        obj.name = d.get("name", obj.name)
        obj.description = d.get("description", obj.description)
        obj.allowed_organization_type = d.get("allowed_organization_type", obj.allowed_organization_type)
        obj.render_metadata = d.get("render_metadata", obj.render_metadata)
        obj.format = d.get("format", obj.format)
        obj.proof_config = d.get("proof_config", obj.proof_config)
        obj.revocation_config = d.get("revocation_config", obj.revocation_config)
        obj.save()

        if "schema_json" in d:
            service = SchemaService()
            service.create_schema_version(
                obj, 
                d["schema_json"], 
                credential_option_id=d.get("credential_option_id")
            )

        from audit.services import AuditService
        AuditService.log(user=request.user, action="credential_type_updated",
                         entity_type="CredentialType", entity_id=obj.id)

        return Response(CredentialTypeSerializer(obj).data)

    def patch(self, request, pk):
        obj = self._get_object(pk)
        if obj is None:
            return Response({"error": "Credential type not found."}, status=status.HTTP_404_NOT_FOUND)

        denied = self._enforce_update_permission(request)
        if denied:
            return denied

        payload = self._normalize_payload(request.data)

        serializer = CredentialTypeUpdateSerializer(data=payload, partial=True)
        serializer.is_valid(raise_exception=True)
        d = serializer.validated_data

        denied = self._enforce_allowed_org_type_match(request, d.get("allowed_organization_type", obj.allowed_organization_type))
        if denied:
            return denied

        schema_data = d.pop("schema_json", None)

        for field, value in d.items():
            if field not in ("schema_json", "credential_option_id"):
                setattr(obj, field, value)
        obj.save()

        if schema_data is not None:
            service = SchemaService()
            service.create_schema_version(
                obj, 
                schema_data, 
                credential_option_id=d.get("credential_option_id")
            )

        from audit.services import AuditService
        AuditService.log(user=request.user, action="credential_type_updated",
                         entity_type="CredentialType", entity_id=obj.id)

        return Response(CredentialTypeSerializer(obj).data)

    def delete(self, request, pk):
        obj = self._get_object(pk)
        if obj is None:
            return Response({"error": "Credential type not found."}, status=status.HTTP_404_NOT_FOUND)

        denied = self._enforce_update_permission(request)
        if denied:
            return denied

        obj.is_active = False
        obj.save()

        from audit.services import AuditService
        AuditService.log(user=request.user, action="credential_type_deleted",
                         entity_type="CredentialType", entity_id=obj.id)

        return Response({"message": f"Credential type '{obj.name}' deleted."}, status=status.HTTP_200_OK)
