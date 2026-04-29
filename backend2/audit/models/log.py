from __future__ import annotations

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class AuditLog(models.Model):
    """
    Tamper-evident record of sensitive system actions.
    Ensures accountability within the SSI ecosystem.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="audit_logs",
        null=True,
        blank=True,
        help_text="User who performed the action (null for anonymous/system actions)",
    )
    action_type = models.CharField(
        max_length=100,
        db_index=True,
        help_text="Machine-readable action name (e.g. credential_issued)",
    )
    target_table = models.CharField(
        max_length=100,
        help_text="The model/table name where the target record lives",
    )
    target_id = models.UUIDField(
        db_index=True,
        help_text="The UUID of the record being acted upon",
    )
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Contextual details (e.g. payload summary, selective disclosure list)",
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        help_text="Remote IP address of the requester",
    )
    timestamp = models.DateTimeField(
        default=timezone.now,
        db_index=True,
        help_text="When the action occurred",
    )

    class Meta:
        db_table = "audit_logs"
        verbose_name = "Audit Log"
        verbose_name_plural = "Audit Logs"
        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=["actor", "timestamp"]),
            models.Index(fields=["action_type", "timestamp"]),
            models.Index(fields=["target_table", "target_id"]),
        ]

    def __str__(self) -> str:
        actor_display = self.actor if self.actor is not None else 'System'
        return f"{self.action_type} by {actor_display} at {self.timestamp}"
