"""
verification/views/qr_views.py

    GET /api/verifications/requests/{id}/qr/         — returns base64 QR data URL (JSON)
    GET /api/verifications/requests/{id}/qr/download/ — returns raw PNG file download
"""
from __future__ import annotations

from django.http import HttpResponse
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from identity.permissions import IsVerifier
from verification.models import VerificationRequest
from verification.services.qr_service import QRGeneratorService


class VerificationRequestQRView(APIView):
    """GET /api/verifications/requests/{id}/qr/ — JSON with base64 data URL."""
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request, pk):
        try:
            vr = VerificationRequest.objects.get(id=pk)
        except VerificationRequest.DoesNotExist:
            return Response({"error": "Verification request not found"}, status=404)

        base_url = request.query_params.get("base_url") or request.build_absolute_uri("/").rstrip("/")
        # Use frontend origin if provided via header
        origin = request.META.get("HTTP_ORIGIN") or base_url

        try:
            result = QRGeneratorService().generate_for_request(vr, base_url=origin)
        except RuntimeError as exc:
            return Response({"error": str(exc)}, status=500)

        return Response(result)


class VerificationRequestQRDownloadView(APIView):
    """GET /api/verifications/requests/{id}/qr/download/ — raw PNG download."""
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request, pk):
        try:
            vr = VerificationRequest.objects.get(id=pk)
        except VerificationRequest.DoesNotExist:
            return HttpResponse("Not found", status=404)

        base_url = request.META.get("HTTP_ORIGIN") or request.build_absolute_uri("/").rstrip("/")

        try:
            png_bytes = QRGeneratorService().generate_raw_bytes(vr, base_url=base_url)
        except RuntimeError as exc:
            return HttpResponse(str(exc), status=500)

        response = HttpResponse(png_bytes, content_type="image/png")
        response["Content-Disposition"] = f'attachment; filename="qr-{vr.request_code}.png"'
        return response
