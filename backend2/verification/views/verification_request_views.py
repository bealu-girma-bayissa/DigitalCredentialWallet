"""
verification/views/verification_request_views.py  —  Verifier Request views

A Verification Request is created by a Verifier before they present a QR
code (or link) to a holder.  It specifies:
    - which credential type is needed
    - which specific claims are required

The holder then responds by creating a Presentation that references this request.

Endpoints exposed:
    GET  /api/verification/requests/       — list requests for the verifier's orgs
    POST /api/verification/requests/       — create a new verification request
    GET  /api/verification/requests/<pk>/  — retrieve one request (public — for QR scans)
"""
import secrets
from datetime import datetime, timedelta

from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema, OpenApiResponse

from verification.models import VerificationRequest
from verification.serializers import VerificationRequestSerializer
from identity.permissions import IsVerifier
from organizations.models import Organization, OrganizationMember
from credentials.models import CredentialType


@extend_schema(
    responses={200: OpenApiResponse(description='List of verification requests.')}
)
class VerificationRequestListCreateView(APIView):
    """
    GET  — list verification requests for the caller's organisations.
    POST — verifier creates a new verification request.
    """
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request):
        """Return all verification requests for the caller's organisations."""
        org_ids = OrganizationMember.objects.filter(
            user=request.user, is_active=True
        ).values_list("organization_id", flat=True)

        requests_qs = VerificationRequest.objects.filter(verifier_org_id__in=org_ids)
        
        # Filter by organization
        organization_id = request.query_params.get("organization_id")
        if organization_id and organization_id != "None":
            try:
                requests_qs = requests_qs.filter(verifier_org_id=organization_id)
            except Exception:
                pass
        
        # Filter by credential type
        credential_type_id = request.query_params.get("credential_type_id")
        if credential_type_id:
            requests_qs = requests_qs.filter(credential_type_id=credential_type_id)
        
        # Filter by fulfillment status
        is_fulfilled = request.query_params.get("is_fulfilled")
        if is_fulfilled is not None:
            requests_qs = requests_qs.filter(is_fulfilled=is_fulfilled.lower() == 'true')

        data = [self._serialize_request(vr) for vr in requests_qs]
        return Response(data)

    def post(self, request):
        """
        Create a verification request.

        Required body fields:
            verifier_org_id       (UUID)
            credential_type_id    (UUID)
            required_claims       (list[str], optional)
            expires_in_days       (int, default 7)
        """
        verifier_org_id = request.data.get("verifier_org_id")
        credential_type_id = request.data.get("credential_type_id")
        required_claims = request.data.get("required_claims", [])
        expires_in_days = request.data.get("expires_in_days", 7)

        if not verifier_org_id:
            return Response(
                {"error": "verifier_org_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not credential_type_id:
            return Response(
                {"error": "credential_type_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # The caller must be a member of the verifying organisation.
        if not OrganizationMember.objects.filter(
            user=request.user,
            organization_id=verifier_org_id,
            is_active=True,
        ).exists():
            return Response(
                {"error": "You are not a member of this organisation."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            verifier_org = Organization.objects.get(id=verifier_org_id)
            credential_type = CredentialType.objects.get(id=credential_type_id)
        except (Organization.DoesNotExist, CredentialType.DoesNotExist) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_404_NOT_FOUND)

        request_code = secrets.token_urlsafe(32)
        expires_at = datetime.now() + timedelta(days=expires_in_days)

        verification_request = VerificationRequest.objects.create(
            verifier_org=verifier_org,
            credential_type=credential_type,
            request_data={
                "required_claims": required_claims,
                "additional_requirements": request.data.get("additional_requirements", {}),
            },
            request_code=request_code,
            expires_at=expires_at,
        )

        from audit.services import AuditService
        AuditService.log(
            user=request.user,
            action="verification_request_created",
            entity_type="VerificationRequest",
            entity_id=verification_request.id,
        )

        return Response(
            self._serialize_request(verification_request),
            status=status.HTTP_201_CREATED,
        )

    # ------------------------------------------------------------------
    # Private helper
    # ------------------------------------------------------------------

    def _serialize_request(self, vr: VerificationRequest) -> dict:
        """
        Return a consistent dict for a VerificationRequest.

        Why a helper dict instead of a ModelSerializer?
            The response contains nested sub-objects and a derived field
            (required_claims extracted from request_data.required_claims).
            Keeping it explicit avoids ambiguity.
        """
        return {
            "id": str(vr.id),
            "verifier_org": {"id": str(vr.verifier_org.id), "name": vr.verifier_org.name},
            "credential_type": (
                {"id": str(vr.credential_type.id), "name": vr.credential_type.name}
                if vr.credential_type else None
            ),
            "request_data": vr.request_data,
            "required_claims": vr.request_data.get("required_claims", []),
            "request_code": vr.request_code,
            "is_fulfilled": vr.is_fulfilled,
            "created_at": vr.created_at,
            "expires_at": vr.expires_at,
        }


@extend_schema(
    responses={200: OpenApiResponse(description='Verification request detail.')}
)
class VerificationRequestDetailView(APIView):
    """
    GET /api/verification/requests/<pk>/

    Public-ish detail view — used when a holder scans a QR code to see
    what is being requested before they share anything.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        """Retrieve one verification request."""
        try:
            vr = VerificationRequest.objects.get(id=pk)
        except VerificationRequest.DoesNotExist:
            return Response(
                {"error": "Verification request not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(
            {
                "id": str(vr.id),
                "verifier_org": {"id": str(vr.verifier_org.id), "name": vr.verifier_org.name},
                "credential_type": (
                    {"id": str(vr.credential_type.id), "name": vr.credential_type.name}
                    if vr.credential_type else None
                ),
                "required_claims": vr.request_data.get("required_claims", []),
                "request_code": vr.request_code,
                "is_fulfilled": vr.is_fulfilled,
                "created_at": vr.created_at,
                "expires_at": vr.expires_at,
            }
        )
