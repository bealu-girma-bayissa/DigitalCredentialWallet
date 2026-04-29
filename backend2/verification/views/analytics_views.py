"""
verification/views/analytics_views.py

Endpoints:
    GET /api/verifications/analytics/summary/  — aggregated stats for the verifier's orgs
    GET /api/verifications/analytics/trends/   — daily verification counts (last 30 days)
"""
from __future__ import annotations

from datetime import timedelta

from django.db.models import Count
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from identity.permissions import IsVerifier
from organizations.models import OrganizationMember
from verification.models import VerificationResult


class VerificationAnalyticsSummaryView(APIView):
    """
    GET /api/verifications/analytics/summary/
    Returns aggregated verification stats for the authenticated verifier's organisations.
    """
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request):
        org_ids = OrganizationMember.objects.filter(
            user=request.user, is_active=True
        ).values_list("organization_id", flat=True)

        qs = VerificationResult.objects.filter(verifier_org_id__in=org_ids)

        total = qs.count()
        success = qs.filter(status=VerificationResult.VerificationStatus.SUCCESS).count()
        failure = qs.filter(status=VerificationResult.VerificationStatus.FAILURE).count()
        processing = qs.filter(status=VerificationResult.VerificationStatus.PROCESSING).count()

        success_rate = round((success / total * 100), 1) if total > 0 else 0.0

        return Response({
            "total": total,
            "success": success,
            "failure": failure,
            "processing": processing,
            "success_rate": success_rate,
        })


class VerificationAnalyticsTrendsView(APIView):
    """
    GET /api/verifications/analytics/trends/
    Returns daily verification counts for the last 30 days, split by status.
    """
    permission_classes = [IsAuthenticated, IsVerifier]

    def get(self, request):
        org_ids = OrganizationMember.objects.filter(
            user=request.user, is_active=True
        ).values_list("organization_id", flat=True)

        since = timezone.now() - timedelta(days=30)

        rows = (
            VerificationResult.objects
            .filter(verifier_org_id__in=org_ids, created_at__gte=since)
            .annotate(date=TruncDate("created_at"))
            .values("date", "status")
            .annotate(count=Count("id"))
            .order_by("date")
        )

        # Build a dict keyed by date for easy consumption
        trends: dict[str, dict] = {}
        for row in rows:
            day = str(row["date"])
   
            if day not in trends:
                trends[day] = {"date": day, "success": 0, "failure": 0, "processing": 0, "total": 0}
            trends[day][row["status"]] += row["count"]
            trends[day]["total"] += row["count"]

        return Response({"trends": list(trends.values())})
