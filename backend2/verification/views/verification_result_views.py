"""
verification/views/verification_result_views.py  —  Verification Result views

Endpoints exposed:
    POST /api/verification/           — verifier triggers verification of a presentation
    GET  /api/verification/results/   — list all results for the verifier's orgs
    GET  /api/verification/results/<pk>/         — full result detail
    GET  /api/verification/results/<pk>/summary/ — business-facing summary (required
                                                   claims only, no raw JWT)
    GET  /api/verification/verify/<presentation_id>/ — direct verification (Full if registered, Limited if anonymous)
"""
from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema, OpenApiResponse

from verification.models import VerificationResult
from verification.serializers import (
    VerificationResultFullSerializer,
    VerificationResultLimitedSerializer,
    VerificationCreateSerializer,
)
from verification.services import VerificationService
from identity.permissions import IsVerifier
from organizations.models import Organization, OrganizationMember


class VerificationCreateView(generics.CreateAPIView):
    """
    POST /api/verification/
    Trigger verification and return the FULL result.
    """
    serializer_class = VerificationCreateSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        verifier_org_id = serializer.validated_data["verifier_org_id"]
        # Permission check
        if not OrganizationMember.objects.filter(
            user=request.user,
            organization_id=verifier_org_id,
            is_active=True,
        ).exists():
            return Response(
                {"error": "You are not a member of this verifier organisation."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            verifier_org = Organization.objects.get(id=verifier_org_id)
            result = VerificationService().verify_presentation(
                verifier_user=request.user,
                verifier_org=verifier_org,
                presentation_id=serializer.validated_data["presentation_id"],
            )
            return Response(
                VerificationResultFullSerializer(result).data,
                status=status.HTTP_201_CREATED,
            )
        except (Organization.DoesNotExist, ValueError) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class VerificationListView(generics.ListAPIView):
    """GET /api/verification/results/ — returns FULL results."""
    serializer_class = VerificationResultFullSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def get_queryset(self):
        org_ids = OrganizationMember.objects.filter(
            user=self.request.user, is_active=True
        ).values_list("organization_id", flat=True)
        qs = VerificationResult.objects.filter(
            verifier_org_id__in=org_ids
        ).select_related(
            "verifier_org", "verifier_user", "presentation"
        ).prefetch_related(
            "presentation__credentials__credential__organization",
            "presentation__credentials__credential__credential_type",
        )
        status_param = self.request.query_params.get("status")
        if status_param:
            normalized = status_param.strip().lower()
            if normalized == "verified":
                normalized = "success"
            elif normalized == "failed":
                normalized = "failure"
            qs = qs.filter(status=normalized)
        return qs


class VerificationDetailView(generics.RetrieveAPIView):
    """GET /api/verification/results/<pk>/ — returns FULL result detail."""
    serializer_class = VerificationResultFullSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def get_queryset(self):
        org_ids = OrganizationMember.objects.filter(
            user=self.request.user, is_active=True
        ).values_list("organization_id", flat=True)
        return VerificationResult.objects.filter(
            verifier_org_id__in=org_ids
        ).select_related(
            "verifier_org", "verifier_user", "presentation"
        ).prefetch_related(
            "presentation__credentials__credential__organization",
            "presentation__credentials__credential__credential_type",
        )


@extend_schema(responses={200: VerificationResultLimitedSerializer})
class VerificationResultSummaryView(generics.RetrieveAPIView):
    """
    GET /api/verification/results/<pk>/summary/
    Returns the LIMITED response for UI/QR scanners.
    """
    serializer_class = VerificationResultLimitedSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def get_queryset(self):
        org_ids = OrganizationMember.objects.filter(
            user=self.request.user, is_active=True
        ).values_list("organization_id", flat=True)
        return VerificationResult.objects.filter(
            verifier_org_id__in=org_ids
        ).select_related(
            "verifier_org", "verifier_user", "presentation"
        ).prefetch_related(
            "presentation__credentials__credential__organization",
            "presentation__credentials__credential__credential_type",
        )


class VerifiedPresentationView(APIView):
    """
    GET /api/verification/verify/<uuid:presentation_id>/
    Triggers verification and returns the result (Full for members, Limited for others).
    Allows unauthenticated access for public verification.
    
    Response format matches frontend expectations:
    {
        "verification_result_id": "uuid",
        "presentation_id": "uuid",
        "holder_did": "did:...",
        "status": "verified" | "failed",
        "verified_claims": {...},
        "credential_disclosures": [...],
        "validity_checks": [...]
    }
    """
    permission_classes = []  # Allow unauthenticated access
    
    @extend_schema(
        responses={
            200: OpenApiResponse(
                description="Success - returns verification result with credential disclosures and validity checks."
            )
        }
    )
    def get(self, request, presentation_id):
        # Determine if we can provide a FULL response
        is_member = False
        verifier_org = None
        
        if request.user.is_authenticated:
            # Get the user's first active organization
            member_record = OrganizationMember.objects.filter(
                user=request.user, is_active=True
            ).first()
            if member_record:
                is_member = True
                verifier_org = member_record.organization

        try:
            result = VerificationService().verify_presentation(
                verifier_user=request.user if request.user.is_authenticated else None,
                verifier_org=verifier_org,
                presentation_id=presentation_id,
            )
            
            # Build the response in the format expected by the frontend
            presentation = result.presentation
            
            # Build credential disclosures
            credential_disclosures = [
                {
                    "credential_id": str(pc.credential.id),
                    "credential_uuid": str(pc.credential.credential_uuid),
                    "credential_type": pc.credential.credential_type.name,
                    "disclosed_claims": pc.disclosed_claims or [],
                    "issuer_org": pc.credential.organization.name,
                    "expires_at": pc.credential.expires_at.isoformat() if pc.credential.expires_at else None,
                    "credential_status": pc.credential.status,
                }
                for pc in presentation.credentials.select_related(
                    "credential",
                    "credential__credential_type",
                    "credential__organization",
                ).all()
            ]
            
            # Build validity checks from verification log
            # Transform the format from backend to frontend expectations
            validity_checks = []
            for cred_log in result.verification_log or []:
                if not isinstance(cred_log, dict):
                    continue
                
                # Transform checks format: success -> status (passed/failed)
                transformed_checks = []
                for check in cred_log.get("checks", []):
                    transformed_checks.append({
                        "name": check.get("name"),
                        "status": "passed" if check.get("success") else "failed",
                        "message": check.get("message"),
                    })
                
                validity_checks.append(
                    {
                        "credential_id": cred_log.get("credential_id"),
                        "credential_type": cred_log.get("credential_type"),
                        "issuer": cred_log.get("issuer"),
                        "checks": transformed_checks,
                    }
                )
            
            # Map status to frontend format
            status_map = {
                "success": "verified",
                "failure": "failed",
            }
            
            response_data = {
                "verification_result_id": str(result.id),
                "presentation_id": str(presentation.id),
                "holder_did": presentation.holder_did,
                "status": status_map.get(result.status, result.status),
                "verified_claims": result.verified_claims or {},
                "credential_disclosures": credential_disclosures,
                "validity_checks": validity_checks,
            }
            
            return Response(response_data, status=status.HTTP_200_OK)
            
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        except Exception as exc:
            import traceback
            traceback.print_exc()
            return Response({"error": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class PresentationVerificationResultView(APIView):
    """
    GET /api/verification/presentations/<uuid:pk>/verification-result/
    
    Retrieves an existing verification result for a presentation.
    Unlike VerifiedPresentationView, this does NOT trigger a new
    verification — it only returns the most recent stored result.
    
    Returns 404 if no verification has been performed yet.
    """
    permission_classes = []

    @extend_schema(
        responses={
            200: OpenApiResponse(
                description="Existing verification result for the presentation."
            ),
            404: OpenApiResponse(description="No verification result found."),
        }
    )
    def get(self, request, pk):
        from verification.models import Presentation

        try:
            presentation = Presentation.objects.get(pk=pk)
        except Presentation.DoesNotExist:
            return Response(
                {"error": "Presentation not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            result = presentation.verification_result
        except VerificationResult.DoesNotExist:
            return Response(
                {"error": "No verification result found for this presentation"},
                status=status.HTTP_404_NOT_FOUND,
            )

        credential_disclosures = [
            {
                "credential_id": str(pc.credential.id),
                "credential_uuid": str(pc.credential.credential_uuid),
                "credential_type": pc.credential.credential_type.name,
                "disclosed_claims": pc.disclosed_claims or [],
                "issuer_org": pc.credential.organization.name,
                "expires_at": pc.credential.expires_at.isoformat() if pc.credential.expires_at else None,
                "credential_status": pc.credential.status,
            }
            for pc in presentation.credentials.select_related(
                "credential",
                "credential__credential_type",
                "credential__organization",
            ).all()
        ]

        validity_checks = []
        for cred_log in result.verification_log or []:
            if not isinstance(cred_log, dict):
                continue
            transformed_checks = []
            for check in cred_log.get("checks", []):
                transformed_checks.append({
                    "name": check.get("name"),
                    "status": "passed" if check.get("success") else "failed",
                    "message": check.get("message"),
                })
            validity_checks.append({
                "credential_id": cred_log.get("credential_id"),
                "credential_type": cred_log.get("credential_type"),
                "issuer": cred_log.get("issuer"),
                "checks": transformed_checks,
            })

        status_map = {"success": "verified", "failure": "failed"}

        response_data = {
            "verification_result_id": str(result.id),
            "presentation_id": str(presentation.id),
            "holder_did": presentation.holder_did,
            "status": status_map.get(result.status, result.status),
            "verified_claims": result.verified_claims or {},
            "credential_disclosures": credential_disclosures,
            "validity_checks": validity_checks,
        }

        return Response(response_data, status=status.HTTP_200_OK)
