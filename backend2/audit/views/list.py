from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from audit.models import AuditLog
from audit.serializers import AuditLogSerializer
from identity.permissions import IsAdmin


class AuditLogListView(generics.ListAPIView):
    """
    List audit logs (admin only).
    Accepts filters for actor_id, action_type, and target_table.
    """

    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        queryset = AuditLog.objects.all()

        actor_id = self.request.query_params.get("actor_id")
        action_type = self.request.query_params.get("action_type")
        target_table = self.request.query_params.get("target_table")

        if actor_id:
            queryset = queryset.filter(actor_id=actor_id)
        if action_type:
            queryset = queryset.filter(action_type=action_type)
        if target_table:
            queryset = queryset.filter(target_table=target_table)

        return queryset.order_by("-timestamp")


class AuditLogDetailView(generics.RetrieveAPIView):
    """Retrieve specific audit log (admin only, immutable)."""

    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = AuditLog.objects.all()
