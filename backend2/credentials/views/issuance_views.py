"""
credentials/views/issuance_views.py  —  Issuance & Revocation views

Endpoints exposed:
    POST /api/credentials/issue/        — issuer creates a new signed credential
    POST /api/credentials/<pk>/revoke/  — issuer revokes an existing credential

Why POST /issue/ instead of POST /?
    Separating the "issue" action from the generic list/create keeps the API
    semantically clear: reading credentials and creating (signing) them are
    very different operations with different validation and signing logic.
"""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from drf_spectacular.utils import extend_schema, OpenApiResponse
from uuid import UUID

from credentials.models.types import CredentialType
from credentials.models.credentials import Credential
from credentials.serializers import (
    CredentialSerializer,
    CredentialIssueSerializer,
    CredentialRevocationSerializer,
)
from credentials.services import IssuanceService, OID4VCIService, RevocationService
from identity.permissions import IsIssuer
from identity.models import User, HolderIdentity, DID
from organizations.models import Organization
from credentials.models.types import CredentialOption


@extend_schema(
    request=CredentialIssueSerializer,
    responses={201: CredentialSerializer},
)
class CredentialIssueView(APIView):
    """
    POST /api/credentials/issue/

    Issue a signed verifiable credential to a holder.

    The body must specify:
        - holder_id        : UUID of the receiving User
        - organization_id  : UUID of the issuing Organisation
        - credential_type_id: UUID of the registered CredentialType
        - credential_data  : dict of claim key/value pairs
        - expires_at       : (optional) ISO 8601 datetime

    Returns the full Credential record on success.
    """
    permission_classes = [IsAuthenticated, IsIssuer]

    def post(self, request):
        """Validate input then delegate all signing logic to IssuanceService."""
        payload = request.data.copy()

        # Issuer API aliases
        payload["credential_type_id"] = payload.get("credential_type_id") or payload.get("type_id")
        option_id = payload.get("option_id") or payload.get("credential_option_id")
        if option_id and not payload.get("specific_type"):
            payload["specific_type"] = str(option_id)

        holder_data = payload.get("holder") or {}
        identifier = payload.get("identifier") or {}
        if isinstance(holder_data, dict):
            payload["holder_national_id"] = payload.get("holder_national_id") or holder_data.get("national_id")
        if isinstance(identifier, dict):
            payload["holder_national_id"] = payload.get("holder_national_id") or identifier.get("national_id")
        payload["holder_national_id"] = payload.get("holder_national_id") or payload.get("national_id")

        payload["credential_data"] = payload.get("credential_data") or payload.get("claims") or {}

        for alias_key in ("type_id", "option_id", "claims", "holder", "template_id"):
            payload.pop(alias_key, None)

        serializer = CredentialIssueSerializer(data=payload)
        try:
            serializer.is_valid(raise_exception=True)
        except Exception as e:
            import traceback
            print(f"Serializer validation error: {str(e)}")
            print(f"Payload: {payload}")
            traceback.print_exc()
            return Response({"error": str(e), "details": serializer.errors if hasattr(serializer, 'errors') else None}, status=status.HTTP_400_BAD_REQUEST)

        request_id = serializer.validated_data.get("request_id")
        request_obj = None
        if request_id:
            from credentials.models.requests import CredentialRequest

            request_obj = CredentialRequest.objects.select_related(
                "holder", "organization", "credential_type", "credential_option"
            ).filter(id=request_id).first()
            if request_obj is None:
                return Response(
                    {"error": "Referenced credential request not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

        # Resolve all foreign keys before calling the service.
        # This keeps the service free of HTTP/ORM lookup concerns.
        try:
            holder = self._resolve_holder(
                serializer.validated_data,
                request_obj=request_obj,
            )
            self._assert_holder_national_id_consistency(
                holder=holder,
                provided_national_id=serializer.validated_data.get("holder_national_id"),
            )

            organization = self._resolve_organization(
                serializer.validated_data,
                request_obj=request_obj,
            )
            credential_type = self._resolve_credential_type(
                serializer.validated_data,
                request_obj=request_obj,
            )
            credential_option = self._resolve_credential_option(
                credential_type=credential_type,
                validated=serializer.validated_data,
            )

            if request_obj and request_obj.credential_option_id:
                credential_option = request_obj.credential_option

            template_id = request.data.get("template_id")
            if template_id:
                from credentials.models.types import CredentialSchema

                template = CredentialSchema.objects.filter(id=template_id, is_active=True).first()
                if template is None:
                    raise ValueError("Template not found.")
                if template.credential_type_id != credential_type.id:
                    raise ValueError("Template does not belong to the selected credential type.")
                if credential_option and template.credential_option_id != credential_option.id:
                    raise ValueError("Template does not belong to the selected credential option.")

                template_org_id = (template.schema_json or {}).get("organization_id")
                if template_org_id and str(template_org_id) != str(organization.id):
                    raise ValueError("Template does not belong to the selected organization.")

                # Ensure issuance uses the template's option when available.
                if template.credential_option_id:
                    credential_option = template.credential_option
        except ValueError as exc:
            import traceback
            print(f"Resolution error: {str(exc)}")
            traceback.print_exc()
            message = str(exc)
            if message == "Referenced credential request not found.":
                return Response({"error": message}, status=status.HTTP_404_NOT_FOUND)
            return Response({"error": message}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            import traceback
            print(f"Unexpected error during resolution: {str(exc)}")
            traceback.print_exc()
            return Response({"error": f"Unexpected error: {str(exc)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        service = IssuanceService()
        try:
            credential = service.issue_credential(
                issuer=request.user,
                holder=holder,
                organization=organization,
                credential_type=credential_type,
                credential_data=serializer.validated_data["credential_data"],
                credential_option=credential_option,
                expires_at=serializer.validated_data.get("expires_at"),
                request_id=request_id,
                template_id=template_id,
            )

            holder_profile = HolderIdentity.objects.filter(user=holder).first()
            return Response(
                {
                    "credential_id": str(credential.id),
                    "status": "issued",
                    "holder": {
                        "id": str(holder.id),
                        "email": holder.email,
                        "national_id": str(holder_profile.fayda_sub).replace("NID_", "") if holder_profile and holder_profile.fayda_sub else None,
                        "full_name": holder_profile.full_name if holder_profile else None,
                    },
                    "rendered_svg": (credential.render_metadata or {}).get("svg_rendered"),
                },
                status=status.HTTP_201_CREATED,
            )
        except ValueError as exc:
            import traceback
            print(f"Issuance service error: {str(exc)}")
            traceback.print_exc()
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            import traceback
            print(f"Unexpected issuance error: {str(exc)}")
            traceback.print_exc()
            return Response({"error": f"Unexpected error during issuance: {str(exc)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def _assert_holder_national_id_consistency(self, *, holder, provided_national_id):
        """Ensure issuance always uses a holder with verified identity and matching national ID."""
        profile = HolderIdentity.objects.filter(user=holder).first()
        if not profile or not profile.fayda_sub:
            raise ValueError("Holder does not have verified national ID information.")

        if not holder.national_id_verified:
            raise ValueError("Holder national ID is not verified.")

        if not provided_national_id:
            return

        expected = str(profile.fayda_sub).replace("NID_", "").strip()
        provided = str(provided_national_id).replace("NID_", "").strip()
        if expected != provided:
            raise ValueError("Provided holder_national_id does not match holder identity record.")

    def _resolve_holder(self, validated_data, request_obj=None):
        holder_id = validated_data.get("holder_id")
        holder_national_id = (validated_data.get("holder_national_id") or "").strip()
        holder_did = (validated_data.get("holder_did") or "").strip()

        if holder_id:
            try:
                return User.objects.get(id=holder_id)
            except User.DoesNotExist:
                raise ValueError("Holder account not found.")

        if holder_national_id:
            normalized = holder_national_id
            candidates = [normalized]
            if not normalized.startswith("NID_"):
                candidates.append(f"NID_{normalized}")

            identity = HolderIdentity.objects.filter(fayda_sub__in=candidates).select_related("user").first()
            if identity:
                return identity.user
            raise ValueError("Holder not found for provided national ID.")

        if holder_did:
            did = DID.objects.select_related("wallet__user").filter(did=holder_did, wallet__is_active=True).first()
            if did:
                return did.wallet.user
            raise ValueError("Holder not found for provided DID.")

        if request_obj is not None:
            return request_obj.holder

        raise ValueError("Provide holder_id, holder_national_id, holder_did, or request_id.")

    def _resolve_organization(self, validated_data, request_obj=None):
        organization_id = validated_data.get("organization_id")
        organization_name = (validated_data.get("organization_name") or "").strip()
        organization_type = (validated_data.get("organization_type") or "").strip()

        is_issuer_user = hasattr(self, "request") and getattr(self.request.user, "role", None) == "issuer"
        normalized_org_id = self._normalize_uuid_value(organization_id)
        if organization_id and normalized_org_id is None and not (organization_name or organization_type):
            if is_issuer_user:
                organization_id = None
            else:
                raise ValueError("organization_id must be a valid UUID.")

        # If no organization_id provided, try to get from issuer's membership
        if normalized_org_id is None and is_issuer_user:
            from organizations.models import OrganizationMember
            membership = OrganizationMember.objects.select_related('organization').filter(
                user=self.request.user,
                is_active=True
            ).first()
            if membership:
                return membership.organization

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
        if organization:
            return organization

        if request_obj is not None:
            return request_obj.organization

        raise ValueError("Organization not found. Please provide organization_id, organization_name, or ensure you are a member of an organization.")

    def _normalize_uuid_value(self, value):
        if value in (None, ""):
            return None
        try:
            return UUID(str(value))
        except (TypeError, ValueError):
            return None

    def _resolve_credential_type(self, validated_data, request_obj=None):
        credential_type_id = validated_data.get("credential_type_id")
        credential_type_name = (validated_data.get("credential_type_name") or "").strip()

        if credential_type_id:
            try:
                return CredentialType.objects.get(id=credential_type_id, is_active=True)
            except CredentialType.DoesNotExist:
                raise ValueError("Credential type not found.")

        if credential_type_name:
            match = CredentialType.objects.filter(name__iexact=credential_type_name, is_active=True).first()
            if match:
                return match
            raise ValueError("Credential type not found for provided credential_type_name.")

        if request_obj is not None:
            return request_obj.credential_type

        raise ValueError("Provide credential_type_id or credential_type_name.")

    def _resolve_credential_option(self, *, credential_type, validated):
        specific_type = (validated.get("specific_type") or "").strip()
        if not specific_type:
            return None

        by_id = CredentialOption.objects.filter(
            id=specific_type,
            credential_type=credential_type,
            is_active=True,
        ).first()
        if by_id:
            return by_id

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


class OID4VCIMetadataView(APIView):
    """GET /api/credentials/oid4vci/.well-known/openid-credential-issuer"""

    permission_classes = [AllowAny]

    def get(self, request):
        service = OID4VCIService()
        metadata = service.get_issuer_metadata(base_url=request.build_absolute_uri("/").rstrip("/"))
        return Response(metadata, status=status.HTTP_200_OK)


class OID4VCICredentialView(APIView):
    """POST /api/credentials/oid4vci/credential"""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        credential_id = request.data.get("credential_id")
        if not credential_id:
            return Response(
                {"error": "credential_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        credential = Credential.objects.filter(
            id=credential_id,
            wallet__user=request.user,
            status=Credential.Status.ACTIVE,
        ).first()
        if credential is None:
            return Response(
                {"error": "Credential not found for authenticated holder."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(
            {
                "format": "jwt_vc_json",
                "credential": credential.credential_jwt,
                "c_nonce": None,
                "c_nonce_expires_in": None,
            },
            status=status.HTTP_200_OK,
        )


class OIDCDiscoveryView(APIView):
    """GET /.well-known/openid-configuration"""

    permission_classes = [AllowAny]

    def get(self, request):
        service = OID4VCIService()
        metadata = service.get_openid_configuration(base_url=request.build_absolute_uri("/").rstrip("/"))
        return Response(metadata, status=status.HTTP_200_OK)


class OID4VCIJWKSView(APIView):
    """GET /api/credentials/oid4vci/jwks"""

    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"keys": []}, status=status.HTTP_200_OK)


@extend_schema(
    request=CredentialRevocationSerializer,
    responses={200: OpenApiResponse(description="Credential revoked successfully.")},
)
@api_view(["POST"])
@permission_classes([IsAuthenticated, IsIssuer])
def revoke_credential_view(request, pk):
    """
    POST /api/credentials/<pk>/revoke/

    Add the credential to the revocation blacklist.
    The revoker must belong to the organisation that originally issued it.
    """
    serializer = CredentialRevocationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    service = RevocationService()
    try:
        service.revoke_credential(
            revoker=request.user,
            credential_id=pk,
            reason=serializer.validated_data["reason"],
        )
        return Response(
            {
                "credential_id": str(pk),
                "status": "revoked",
            },
            status=status.HTTP_200_OK,
        )
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except PermissionError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_403_FORBIDDEN)
