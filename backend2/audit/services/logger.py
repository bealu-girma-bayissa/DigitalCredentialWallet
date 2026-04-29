from __future__ import annotations

import uuid
from typing import TYPE_CHECKING
from django.utils import timezone
from audit.models import AuditLog

if TYPE_CHECKING:
    from django.conf import settings


class AuditService:
    """
    Central logging service used across all apps.
    Encapsulates audit row creation logic.
    """

    def log_action(
        self,
        actor: settings.AUTH_USER_MODEL,
        action_type: str,
        target_table: str,
        target_id: uuid.UUID,
        metadata: dict | None = None,
        ip_address: str | None = None,
    ) -> AuditLog:
        """
        Create a new audit entry.
        """
        if metadata is None:
            metadata = {}

        return AuditLog.objects.create(
            actor=actor,
            action_type=action_type,
            target_table=target_table,
            target_id=target_id,
            metadata=metadata,
            ip_address=ip_address,
            timestamp=timezone.now(),
        )

    @classmethod
    def log(
        cls,
        user,
        action: str,
        entity_type: str,
        entity_id: uuid.UUID,
        metadata: dict | None = None,
        ip_address: str | None = None,
    ) -> AuditLog:
        """
        Quick convenience method call across the system.
        """
        instance = cls()
        return instance.log_action(
            actor=user,
            action_type=action,
            target_table=entity_type,
            target_id=entity_id,
            metadata=metadata,
            ip_address=ip_address,
        )


class AuditQueryService:
    """
    Separated service for reading/filtering audit logs.
    Follows CQRS patterns to keep the logging service write-only.
    """

    def get_logs(self, **filters) -> models.QuerySet[AuditLog]:
        """
        Apply common filters and return a queryset.
        Supports: actor_id, action_type, target_table, etc.
        """
        return AuditLog.objects.filter(**filters).order_by("-timestamp")
