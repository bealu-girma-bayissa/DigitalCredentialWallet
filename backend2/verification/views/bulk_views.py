"""
verification/views/bulk_views.py

Endpoints:
    POST /api/verification/bulk/             — submit a list of presentation IDs for batch verification
    GET  /api/verification/bulk/{id}/        — poll status of a bulk job
    GET  /api/verification/bulk/{id}/results/ — get per-presentation results
"""
from __future__ import annotations

import uuid

from django.core.cache import cache
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from identity.permissions import IsVerifier
from organizations.models import Organization, OrganizationMember
from verification.models import VerificationResult
from verification.serializers import VerificationResultFullSerializer
from verification.services import VerificationService


class BulkVerificationView(APIView):
    """
    POST /api/verification/bulk/
    Body: { "verifier_org_id": "<uuid>", "presentation_ids": ["<uuid>", ...] }

    Synchronously verifies each presentation and stores results.
    Returns a job summary with a job_id for polling.
    """
    permission_classes = [IsAuthenticated, IsVerifier]

    def post(self, request):
        verifier_org_id = request.data.get("verifier_org_id")
        presentation_ids = request.data.get("presentation_ids", [])

        if not verifier_org_id:
            return Response({"error": "verifier_org_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        if not isinstance(presentation_ids, list) or len(presentation_ids) == 0:
            return Response({"error": "presentation_ids must be a non-empty list"}, status=status.HTTP_400_BAD_REQUEST)
        if len(presentation_ids) > 100:
            return Response({"error": "Maximum 100 presentations per bulk request"}, status=status.HTTP_400_BAD_REQUEST)

        if not OrganizationMember.objects.filter(
            user=request.user, organization_id=verifier_org_id, is_active=True
        ).exists():
            return Response({"error": "You are not a member of this organisation."}, status=status.HTTP_403_FORBIDDEN)

        try:
            verifier_org = Organization.objects.get(id=verifier_org_id)
        except Organization.DoesNotExist:
            return Response({"error": "Organisation not found"}, status=status.HTTP_404_NOT_FOUND)

        service = VerificationService()
        job_id = str(uuid.uuid4())
        results = []
        success_count = 0
        failure_count = 0

        for pid in presentation_ids:
            try:
                result = service.verify_presentation(
                    verifier_user=request.user,
                    verifier_org=verifier_org,
                    presentation_id=pid,
                )
                results.append({
                    "presentation_id": pid,
                    "result_id": str(result.id),
                    "status": result.status,
                    "error": None,
                })
                if result.status == VerificationResult.VerificationStatus.SUCCESS:
                    success_count += 1
                else:
                    failure_count += 1
            except Exception as exc:
                results.append({
                    "presentation_id": pid,
                    "result_id": None,
                    "status": "error",
                    "error": str(exc),
                })
                failure_count += 1

        # Cache job summary for polling (TTL 1 hour)
        job_data = {
            "job_id": job_id,
            "total": len(presentation_ids),
            "success": success_count,
            "failure": failure_count,
            "results": results,
        }
        cache.set(f"bulk_job_{job_id}", job_data, 3600)

        return Response(job_data, status=status.HTTP_201_CREATED)


class BulkVerificationJobView(APIView):
    """
    GET /api/verification/bulk/{job_id}/
    Returns the cached job summary.
    """
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request, job_id):
        job_data = cache.get(f"bulk_job_{job_id}")
        if not job_data:
            return Response({"error": "Job not found or expired"}, status=status.HTTP_404_NOT_FOUND)
        return Response(job_data)


class BulkVerificationResultsView(APIView):
    """
    GET /api/verification/bulk/{job_id}/results/
    Returns full VerificationResult objects for a completed bulk job.
    """
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request, job_id):
        job_data = cache.get(f"bulk_job_{job_id}")
        if not job_data:
            return Response({"error": "Job not found or expired"}, status=status.HTTP_404_NOT_FOUND)

        result_ids = [r["result_id"] for r in job_data["results"] if r["result_id"]]
        org_ids = OrganizationMember.objects.filter(
            user=request.user, is_active=True
        ).values_list("organization_id", flat=True)

        results = VerificationResult.objects.filter(
            id__in=result_ids, verifier_org_id__in=org_ids
        ).select_related("verifier_org", "verifier_user", "presentation")

        return Response(VerificationResultFullSerializer(results, many=True).data)
