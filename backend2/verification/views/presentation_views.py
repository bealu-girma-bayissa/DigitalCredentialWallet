"""
verification/views/presentation_views.py  —  Presentation Layer views

Endpoints exposed:
    GET  /api/verification/presentations/       — list presentations
    POST /api/verification/presentations/       — holder shares credentials
    GET  /api/verification/presentations/<pk>/  — retrieve one presentation

POST body (PresentationCreateSerializer):
    {
        "credential_ids": ["uuid", ...],
        "verifier_org_id": "uuid",           (optional)
        "verification_request_id": "uuid",   (optional — infers verifier_org)
        "disclosed_claims": ["full_name", ...] (optional — selective disclosure)
    }
"""
from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from verification.models import Presentation
from verification.serializers import PresentationSerializer, PresentationCreateSerializer
from verification.services import PresentationService
from identity.permissions import IsHolder
from organizations.models import Organization, OrganizationMember


class PresentationListCreateView(generics.ListCreateAPIView):
    """
    GET  — holders see their own presentations; verifiers see presentations
           addressed to their organisations.
    POST — holder creates a new presentation (shares credentials).
    """
    serializer_class = PresentationSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        """Only holders may create (POST) presentations."""
        if self.request.method == "POST":
            return [IsAuthenticated(), IsHolder()]
        return [IsAuthenticated()]

    def get_queryset(self):
        """
        Scope presentations to what the caller is allowed to see.

        Holders see their own (matched by holder DID).
        Verifiers see presentations sent to their organisations.
        """
        user = self.request.user

        if user.role == 'holder':
            holder_dids = self._get_holder_dids(user)
            return Presentation.objects.filter(holder_did__in=holder_dids)

        if user.role == 'verifier':
            org_ids = OrganizationMember.objects.filter(
                user=user, is_active=True
            ).values_list("organization_id", flat=True)
            return Presentation.objects.filter(verifier_org_id__in=org_ids)

        return Presentation.objects.none()

    def create(self, request, *args, **kwargs):
        """
        Holder submits a presentation.

        If a verification_request_id is provided but verifier_org_id is not,
        the verifier organisation is inferred from the request record.
        """
        serializer = PresentationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        verifier_org = self._resolve_verifier_org(serializer.validated_data)
        verification_request = self._resolve_verification_request(
            serializer.validated_data, verifier_org
        )

        # If verifier_org was not provided but can be inferred from the request:
        if verifier_org is None and verification_request is not None:
            verifier_org = verification_request.verifier_org

        if verifier_org is None:
            return Response(
                {"error": "No verifier organisation could be determined. Provide verifier_org_id or a valid verification_request_id."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = PresentationService()
        try:
            presentation = service.create_presentation(
                holder=request.user,
                credential_ids=serializer.validated_data["credential_ids"],
                verifier_org=verifier_org,
                verification_request=verification_request,
                disclosed_claims=serializer.validated_data.get("disclosed_claims"),
            )
            return Response(
                PresentationSerializer(presentation).data,
                status=status.HTTP_201_CREATED,
            )
        except (ValueError, PermissionError) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    def _get_holder_dids(self, user) -> list:
        """Return all DID strings belonging to the given holder user."""
        from identity.models import DID, Wallet
        wallets = Wallet.objects.filter(user=user)
        return DID.objects.filter(wallet__in=wallets).values_list("did", flat=True)

    def _resolve_verifier_org(self, validated_data):
        """
        Look up Organization by verifier_org_id if provided.

        Returns None when the field is absent — the caller handles inference.
        """
        verifier_org_id = validated_data.get("verifier_org_id")
        if not verifier_org_id:
            return None
        try:
            return Organization.objects.get(id=verifier_org_id)
        except Organization.DoesNotExist:
            from rest_framework.exceptions import NotFound
            raise NotFound("Verifier organisation not found.")

    def _resolve_verification_request(self, validated_data, verifier_org):
        """
        Look up VerificationRequest by verification_request_id if provided.

        Returns None when the field is absent.
        """
        from verification.models import VerificationRequest

        vr_id = validated_data.get("verification_request_id")
        if not vr_id:
            return None
        try:
            return VerificationRequest.objects.get(id=vr_id)
        except VerificationRequest.DoesNotExist:
            from rest_framework.exceptions import NotFound
            raise NotFound("Verification request not found.")


class PresentationDetailView(generics.RetrieveAPIView):
    """GET — retrieve the full details of a single presentation."""
    serializer_class = PresentationSerializer
    permission_classes = []  # Allow unauthenticated access for public verification

    def get_queryset(self):
        user = self.request.user

        # Unauthenticated users can view any presentation (public verification)
        if not user.is_authenticated:
            return Presentation.objects.all()

        # Holders see their own presentations
        if user.role == 'holder':
            from identity.models import DID, Wallet
            wallets = Wallet.objects.filter(user=user)
            holder_dids = DID.objects.filter(wallet__in=wallets).values_list("did", flat=True)
            return Presentation.objects.filter(holder_did__in=holder_dids)

        # Verifiers see presentations addressed to their orgs
        if user.role == 'verifier':
            org_ids = OrganizationMember.objects.filter(
                user=user, is_active=True
            ).values_list("organization_id", flat=True)
            return Presentation.objects.filter(verifier_org_id__in=org_ids)

        # Admins see all
        if user.is_staff or user.is_superuser:
            return Presentation.objects.all()

        return Presentation.objects.none()
