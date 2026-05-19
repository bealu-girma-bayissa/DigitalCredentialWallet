from __future__ import annotations

import base64
import io

from rest_framework import status, generics, response
from rest_framework.permissions import IsAuthenticated
from rest_framework.serializers import Serializer

from identity.models import DID
from identity.permissions import IsHolder, IsVerifier
from organizations.models import OrganizationMember
from verification.services.holder_initiated_service import HolderInitiatedService
from verification.serializers.presentation import (
    HolderInitiatedPresentationSerializer,
    VerifierScanPresentationSerializer,
    PresentationSerializer
)
from verification.serializers.result import VerificationResultFullSerializer
from verification.models import Presentation, VerificationResult


class HolderPresentationGenerateView(generics.CreateAPIView):
    """
    POST: Holder creates a Presentation (QR/Link) from their wallet.
    Step 1 of Holder-initiated flow.
    """
    serializer_class = HolderInitiatedPresentationSerializer
    permission_classes = [IsAuthenticated, IsHolder]

    def _build_share_link(self, request, presentation_id):
        base = request.query_params.get("base_url")
        if not base:
            origin = request.META.get("HTTP_ORIGIN")
            if origin:
                base = origin
            else:
                base = request.build_absolute_uri("/").rstrip("/")
        base = base.rstrip("/")
        return f"{base}/verify/p/{presentation_id}"

    def _build_qr_data_url(self, link: str):
        try:
            import qrcode
        except ImportError:
            return None

        qr = qrcode.QRCode(
            version=None,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=10,
            border=4,
        )
        qr.add_data(link)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")

        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)
        b64 = base64.b64encode(buffer.read()).decode("utf-8")
        return f"data:image/png;base64,{b64}"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = HolderInitiatedService()
        
        try:
            presentation = service.create_holder_vp(
                holder=request.user,
                credential_ids=serializer.validated_data["credential_ids"],
                callback_url=serializer.validated_data.get("callback_url"),
                disclosed_claims=serializer.validated_data.get("disclosed_claims"),
                expires_in_minutes=serializer.validated_data.get("expires_in_minutes", 60)
            )
        except (ValueError, PermissionError) as exc:
            return response.Response(
                {"error": str(exc)}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        payload = PresentationSerializer(presentation).data
        share_link = self._build_share_link(request, presentation.id)
        payload["share_link"] = share_link
        payload["qr_data_url"] = self._build_qr_data_url(share_link)

        return response.Response(payload, status=status.HTTP_201_CREATED)


class VerifierPresentationScanView(generics.CreateAPIView):
    """
    POST: Verifier scans/pastes the Holder's presentation ID to verify it.
    Step 2 of Holder-initiated flow.
    """
    serializer_class = VerifierScanPresentationSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Get verifier's organization context
        try:
            org_member = OrganizationMember.objects.get(user=request.user, is_active=True)
            org = org_member.organization
        except OrganizationMember.DoesNotExist:
            return response.Response(
                {"error": "Verifier must belong to an active organization."},
                status=status.HTTP_403_FORBIDDEN
            )

        from verification.models import Presentation
        try:
            presentation = Presentation.objects.get(id=serializer.validated_data["presentation_id"])
        except Presentation.DoesNotExist:
            return response.Response({"error": "Presentation not found."}, status=status.HTTP_404_NOT_FOUND)

        service = HolderInitiatedService()
        try:
            result = service.verify_by_scan(
                verifier_user=request.user,
                verifier_org=org,
                presentation=presentation
            )
        except ValueError as e:
            return response.Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        credential_disclosures = [
            {
                "credential_id": str(pc.credential.id),
                "credential_uuid": str(pc.credential.credential_uuid),
                "credential_type": pc.credential.credential_type.name,
                "disclosed_claims": pc.disclosed_claims or [],
                "issuer_org": pc.credential.organization.name,
                "expires_at": pc.credential.expires_at,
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
            transformed_checks = [
                {
                    "name": check.get("name"),
                    "status": "passed" if check.get("success") else "failed",
                    "message": check.get("message"),
                }
                for check in cred_log.get("checks", [])
            ]
            validity_checks.append(
                {
                    "credential_id": cred_log.get("credential_id"),
                    "credential_type": cred_log.get("credential_type"),
                    "issuer": cred_log.get("issuer"),
                    "checks": transformed_checks,
                }
            )

        status_map = {"success": "verified", "failure": "failed"}

        return response.Response(
            {
                "verification_result_id": str(result.id),
                "presentation_id": str(presentation.id),
                "holder_did": presentation.holder_did,
                "status": status_map.get(result.status, result.status),
                "verified_claims": result.verified_claims,
                "verifier_org_name": org.name,
                "presentation_disclosed_claims": presentation.disclosed_claims_snapshot or [],
                "credential_disclosures": credential_disclosures,
                "validity_checks": validity_checks,
            },
            status=status.HTTP_200_OK
        )


class HolderVerificationHistoryView(generics.ListAPIView):
    """
    GET: Holder retrieves history of who verified them.
    Shows: Company Name + When + Which Credentials.
    """
    permission_classes = [IsAuthenticated, IsHolder]

    def get_queryset(self):
        wallets = self.request.user.wallets.all()
        holder_dids = DID.objects.filter(wallet__in=wallets).values_list("did", flat=True)
        return VerificationResult.objects.filter(
            presentation__holder_did__in=holder_dids,
            status="success",
        ).select_related("verifier_org", "presentation").prefetch_related(
            "presentation__credentials__credential__credential_type"
        ).order_by("-created_at")

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        history = [
            {
                "verified_at": entry.created_at,
                "verifier_org": entry.verifier_org.name if entry.verifier_org else None,
                "credentials": list(
                    entry.presentation.credentials.values_list(
                        "credential__credential_type__name", flat=True
                    ).distinct()
                ) if entry.presentation else [],
                "status": entry.status,
                "presentation_id": str(entry.presentation.id) if entry.presentation else None,
            }
            for entry in queryset
        ]
        return response.Response(history)


class VerifierVerifiedHoldersView(generics.ListAPIView):
    """
    GET: Verifier retrieves a list of all holders they have verified.
    """
    serializer_class = VerificationResultFullSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def get_queryset(self):
        # Filter by verifier's organization
        try:
            org_member = OrganizationMember.objects.get(user=self.request.user, is_active=True)
            return VerificationResult.objects.filter(
                verifier_org=org_member.organization
            ).select_related('presentation', 'verifier_org', 'verifier_user').order_by('-created_at')
        except OrganizationMember.DoesNotExist:
            return VerificationResult.objects.none()


class VerifierVerifiedHolderDetailView(generics.RetrieveAPIView):
    """
    GET: Verifier retrieves detailed shared data for a specific verification result.
    """
    serializer_class = VerificationResultFullSerializer
    permission_classes = [IsAuthenticated, IsVerifier]

    def get_queryset(self):
        try:
            org_member = OrganizationMember.objects.get(user=self.request.user, is_active=True)
            return VerificationResult.objects.filter(
                verifier_org=org_member.organization
            )
        except OrganizationMember.DoesNotExist:
            return VerificationResult.objects.none()
