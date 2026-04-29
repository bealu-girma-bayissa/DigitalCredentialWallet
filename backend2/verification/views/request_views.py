from __future__ import annotations

from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from verification.models import VerificationRequest
from verification.serializers import VerificationRequestSerializer
from verification.services import VerificationRequestService
from identity.permissions import IsVerifier
from organizations.models import OrganizationMember, Organization
from credentials.models import CredentialType


class VerificationRequestListCreateView(generics.ListCreateAPIView):
    """
    GET  — list verification requests for the caller's organisations.
    POST — verifier creates a new verification request.
    """

    serializer_class = VerificationRequestSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def get_queryset(self):
        """Scope requests to current verifier's organizations."""
        org_ids = OrganizationMember.objects.filter(
            user=self.request.user, is_active=True
        ).values_list("organization_id", flat=True)
        return VerificationRequest.objects.filter(verifier_org_id__in=org_ids)

    def create(self, request, *args, **kwargs):
        """Verifier creates a new verification request."""
        verifier_org_id = request.data.get("verifier_org_id")
        credential_type_id = request.data.get("credential_type_id")
        required_claims = request.data.get("required_claims", [])
        expires_in_days = request.data.get("expires_in_days", 7)

        if not OrganizationMember.objects.filter(
            user=request.user, organization_id=verifier_org_id, is_active=True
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

        service = VerificationRequestService()
        verification_request = service.create_request(
            verifier_org=verifier_org,
            credential_type=credential_type,
            required_claims=required_claims,
            expires_in_days=expires_in_days,
        )

        return Response(
            VerificationRequestSerializer(verification_request).data,
            status=status.HTTP_201_CREATED,
        )


class VerificationRequestDetailView(generics.RetrieveAPIView):
    """
    Public-ish detail view — used when a holder scans a QR code to see
    what is being requested before they share anything.
    """

    permission_class_list = [IsAuthenticated]
    queryset = VerificationRequest.objects.all()
    serializer_class = VerificationRequestSerializer
