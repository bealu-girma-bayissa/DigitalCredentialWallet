from __future__ import annotations

from rest_framework import serializers
from audit.models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):
    """
    Standard serializer for individual audit log entries.
    Includes simplified actor identification.
    """

    actor_email = serializers.EmailField(source="actor.email", read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            "id",
            "actor",
            "actor_email",
            "action_type",
            "target_table",
            "target_id",
            "metadata",
            "ip_address",
            "timestamp",
        ]
        read_only_fields = ["id", "timestamp"]
