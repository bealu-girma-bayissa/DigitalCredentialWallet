"""Credential request endpoints: create/list/detail/approve/reject."""
from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from uuid import UUID

from credentials.models.requests import CredentialRequest
from credentials.models.types import CredentialType, CredentialOption
from credentials.serializers import (
    CredentialRequestSerializer,
    CredentialRequestCreateSerializer,
    CredentialRequestStatusUpdateSerializer,
)
from credentials.services import RequestService, SchemaService
from identity.permissions import IsHolder, IsIssuer
from identity.models import HolderIdentity
from organizations.models import Organization


class CredentialRequestListCreateView(generics.ListCreateAPIView):
    """GET: list visible requests. POST: holder creates request."""
    serializer_class = CredentialRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsHolder()]
        return [IsAuthenticated()]

    def get_queryset(self):
        """Apply simple role-based request visibility."""
        from organizations.models import OrganizationMember

        user = self.request.user
        base = CredentialRequest.objects.select_related(
            "holder",
            "organization",
            "credential_type",
            "reviewed_by",
            "credential",
        )
        if user.role == "holder":
            return base.filter(holder=user).order_by("-created_at")

        if user.role == "issuer":
            org_ids = OrganizationMember.objects.filter(
                user=user, is_active=True
            ).values_list("organization_id", flat=True)
            queryset = base.filter(organization_id__in=org_ids)
            req_org_id = self.request.query_params.get("organization_id")
            if req_org_id and req_org_id != "None":
                try:
                    queryset = queryset.filter(organization_id=req_org_id)
                except Exception:
                    pass
            status_filter = self.request.query_params.get("status")
            if status_filter:
                queryset = queryset.filter(status=status_filter)
            return queryset.order_by("-created_at")

        if user.role == "admin":
            return base.order_by("-created_at")
            return base

        return CredentialRequest.objects.none()

    def create(self, request, *args, **kwargs):
        """Create a holder request using validated payload."""
        serializer = CredentialRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        org_id = serializer.validated_data.get("organization_id")
        org_type = serializer.validated_data.get("organization_type", "")
        org_name = serializer.validated_data.get("organization_name", "")

        credential_type_id = serializer.validated_data.get("credential_type_id")
        credential_type_name = serializer.validated_data.get("credential_type", "")
        specific_type = serializer.validated_data.get("specific_type", "")

        # Resolve foreign keys before passing to the service.
        try:
            organization = self._resolve_organization(
                organization_id=org_id,
                organization_type=org_type,
                organization_name=org_name,
            )
            credential_type = self._resolve_credential_type(
                credential_type_id=credential_type_id,
                credential_type_name=credential_type_name,
            )
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_404_NOT_FOUND)

        service = RequestService()
        try:
            # Resolve optional option_id if provided (replaces schema_id from previous version)
            option_id = serializer.validated_data.get("credential_option_id")
            credential_option = self._resolve_credential_option(
                credential_type=credential_type,
                option_id=option_id,
                specific_type=specific_type,
            )

            additional_claims = serializer.validated_data.get("additional_claims", {})
            additional_claims.setdefault(
                "request_context",
                {
                    "submission_method": serializer.validated_data.get("submission_method", CredentialRequest.Method.HOLDER),
                }
            )

            credential_request = service.create_credential_request(
                holder=self.request.user,
                organization=organization,
                credential_type=credential_type,
                credential_option=credential_option,
                additional_claims=additional_claims,
                submission_method=serializer.validated_data.get(
                    "submission_method", CredentialRequest.Method.HOLDER
                ),
            )

            response_data = CredentialRequestSerializer(credential_request).data
            template_payload = None
            if credential_request.credential_schema_id:
                schema = credential_request.credential_schema
                fields = SchemaService().get_fields_for_schema(schema.id)
                template_payload = {
                    "schema_id": str(schema.id),
                    "schema_version": schema.version,
                    "credential_type_id": str(credential_request.credential_type_id),
                    "credential_option_id": str(credential_request.credential_option_id) if credential_request.credential_option_id else None,
                    "specific_type": credential_request.credential_option.name if credential_request.credential_option else None,
                    "fields": fields,
                    "svg_template_available": bool(
                        (schema.schema_json or {}).get("svg_template")
                        or (credential_type.render_metadata or {}).get("svg_template")
                        or (credential_type.render_metadata or {}).get("svg_templates")
                    ),
                }

            response_data["selected_template"] = template_payload
            return Response(
                response_data,
                status=status.HTTP_201_CREATED,
            )
        except (ValueError, CredentialOption.DoesNotExist) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    def _resolve_organization(self, *, organization_id=None, organization_type: str = "", organization_name: str = ""):
        normalized_org_id = self._normalize_uuid_value(organization_id)
        if organization_id and normalized_org_id is None and not (organization_type or organization_name):
            raise ValueError("organization_id must be a valid UUID.")

        if normalized_org_id:
            try:
                return Organization.objects.select_related("organization_type").get(id=normalized_org_id, is_active=True)
            except Organization.DoesNotExist:
                raise ValueError("Organization not found.")

        queryset = Organization.objects.select_related("organization_type").filter(is_active=True)
        if organization_name:
            queryset = queryset.filter(name__iexact=organization_name)
        if organization_type:
            queryset = queryset.filter(organization_type__name__iexact=organization_type)

        organization = queryset.first()
        if organization is None:
            raise ValueError("Organization not found for the provided organization_name/organization_type.")
        return organization

    def _normalize_uuid_value(self, value):
        if value in (None, ""):
            return None
        try:
            return UUID(str(value))
        except (TypeError, ValueError):
            return None

    def _resolve_credential_type(self, *, credential_type_id=None, credential_type_name: str = ""):
        if credential_type_id:
            try:
                return CredentialType.objects.get(id=credential_type_id, is_active=True)
            except CredentialType.DoesNotExist:
                raise ValueError("Credential type not found.")

        if credential_type_name:
            match = CredentialType.objects.filter(name__iexact=credential_type_name, is_active=True).first()
            if match:
                return match
            raise ValueError("Credential type not found for the provided credential_type.")

        raise ValueError("Provide credential_type_id or credential_type.")

    def _resolve_credential_option(self, *, credential_type, option_id=None, specific_type: str = ""):
        if option_id:
            try:
                return CredentialOption.objects.get(
                    id=option_id,
                    credential_type=credential_type,
                    is_active=True,
                )
            except CredentialOption.DoesNotExist:
                raise ValueError("Credential option not found for this credential type.")

        if specific_type:
            by_name = CredentialOption.objects.filter(
                credential_type=credential_type,
                is_active=True,
                name__iexact=specific_type,
            ).first()
            if by_name:
                return by_name

            by_code = CredentialOption.objects.filter(
                credential_type=credential_type,
                is_active=True,
                code__iexact=specific_type,
            ).first()
            if by_code:
                return by_code

            raise ValueError("specific_type does not match any active credential option.")

        return None


class CredentialRequestDetailView(generics.RetrieveAPIView):
    """Retrieve one visible credential request."""
    serializer_class = CredentialRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Apply the same role-based scope used in list endpoint."""
        from organizations.models import OrganizationMember

        user = self.request.user
        base = CredentialRequest.objects.select_related(
            "holder",
            "organization",
            "credential_type",
            "reviewed_by",
            "credential",
        )

        if user.role == "holder":
            return base.filter(holder=user)

        if user.role == "issuer":
            org_ids = OrganizationMember.objects.filter(
                user=user, is_active=True
            ).values_list("organization_id", flat=True)
            return base.filter(organization_id__in=org_ids)

        if user.role == "admin":
            return base

        return CredentialRequest.objects.none()


class CredentialRequestUpdateView(generics.UpdateAPIView):
    """PATCH/PUT status update for issuer workflow."""
    serializer_class = CredentialRequestStatusUpdateSerializer
    permission_classes = [IsAuthenticated, IsIssuer]
    queryset = CredentialRequest.objects.all()

    def update(self, request, *args, **kwargs):
        """Approve or reject using one status field."""
        credential_request = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = RequestService()
        try:
            updated_request = service.update_request_status(
                reviewer=request.user,
                request_id=credential_request.id,
                new_status=serializer.validated_data["status"],
            )
            return Response(
                CredentialRequestSerializer(updated_request).data,
                status=status.HTTP_200_OK,
            )
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsIssuer])
def approve_credential_request_view(request, pk):
    """Approve request shortcut endpoint."""
    service = RequestService()
    try:
        updated_request = service.approve_request(reviewer=request.user, request_id=pk)
        return Response(
            CredentialRequestSerializer(updated_request).data,
            status=status.HTTP_200_OK,
        )
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsIssuer])
def reject_credential_request_view(request, pk):
    """Reject request shortcut endpoint."""
    reason = request.data.get("reason", "No reason provided")
    service = RequestService()
    try:
        updated_request = service.reject_request(
            reviewer=request.user,
            request_id=pk,
            reason=reason,
        )
        return Response(
            {
                "message": "Request rejected.",
                "reason": reason,
                "request": CredentialRequestSerializer(updated_request).data,
            },
            status=status.HTTP_200_OK,
        )
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class HolderCredentialRequestCreateView(generics.CreateAPIView):
    """Holder-only clean request endpoint: POST /api/v1/holder/requests."""

    permission_classes = [IsAuthenticated, IsHolder]
    serializer_class = CredentialRequestCreateSerializer

    def create(self, request, *args, **kwargs):
        payload = request.data.copy()

        # Clean API aliases
        payload["credential_type_id"] = payload.get("credential_type_id") or payload.get("type_id")
        payload["credential_option_id"] = payload.get("credential_option_id") or payload.get("option_id")
        payload["additional_claims"] = payload.get("additional_claims") or payload.get("data") or {}

        identifier = payload.get("identifier") or {}
        national_id = None
        if isinstance(identifier, dict):
            national_id = identifier.get("national_id")

        serializer = CredentialRequestCreateSerializer(data=payload)
        serializer.is_valid(raise_exception=True)

        org_id = serializer.validated_data.get("organization_id")
        type_id = serializer.validated_data.get("credential_type_id")
        option_id = serializer.validated_data.get("credential_option_id")

        organization = Organization.objects.select_related("organization_type").filter(id=org_id, is_active=True).first()
        if organization is None:
            return Response({"error": "Organization not found."}, status=status.HTTP_404_NOT_FOUND)

        credential_type = CredentialType.objects.filter(id=type_id, is_active=True).first()
        if credential_type is None:
            return Response({"error": "Credential type not found."}, status=status.HTTP_404_NOT_FOUND)

        credential_option = None
        if option_id:
            credential_option = CredentialOption.objects.filter(
                id=option_id,
                credential_type=credential_type,
                is_active=True,
            ).first()
            if credential_option is None:
                return Response({"error": "Credential option not found."}, status=status.HTTP_404_NOT_FOUND)

        if national_id:
            profile = HolderIdentity.objects.filter(user=request.user).first()
            if not profile or not profile.fayda_sub:
                return Response(
                    {"error": "Authenticated holder has no verified national ID profile."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            expected = str(profile.fayda_sub).replace("NID_", "").strip()
            provided = str(national_id).replace("NID_", "").strip()
            if provided != expected:
                return Response({"error": "identifier.national_id does not match authenticated holder."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            created = RequestService().create_credential_request(
                holder=request.user,
                organization=organization,
                credential_type=credential_type,
                credential_option=credential_option,
                additional_claims=serializer.validated_data.get("additional_claims", {}),
                submission_method=CredentialRequest.Method.HOLDER,
            )
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(
            {
                "request_id": str(created.id),
                "status": created.status,
            },
            status=status.HTTP_201_CREATED,
        )
