from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from audit.models import AuditLog
from audit.serializers import AuditLogSerializer
from identity.permissions import IsAdmin


class AuditLogUserView(generics.ListAPIView):
    """List audit logs for a specific user (admin only)."""

    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        user_id = self.kwargs.get("user_id")
        return AuditLog.objects.filter(actor_id=user_id).order_by("-timestamp")


class AuditLogCredentialView(generics.ListAPIView):
    """
    List audit logs for a specific credential (admin only).
    Detects if the credential is the direct target or exists in metadata.
    """

    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        credential_id = self.kwargs.get("credential_id")

        return (
            AuditLog.objects.filter(target_table="Credential", target_id=credential_id)
            | AuditLog.objects.filter(
                metadata__contains={"credential_id": str(credential_id)}
            )
        ).order_by("-timestamp")
