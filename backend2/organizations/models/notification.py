"""
Issuer Notification Model

Tracks notifications for issuer organizations.
"""

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class IssuerNotification(models.Model):
    """
    Notifications for issuer organizations about credential issuance, revocation, and system events.
    """
    
    class NotificationType(models.TextChoices):
        CREDENTIAL_ISSUED = 'credential_issued', 'Credential Issued'
        CREDENTIAL_REVOKED = 'credential_revoked', 'Credential Revoked'
        BULK_JOB_COMPLETE = 'bulk_job_complete', 'Bulk Job Complete'
        VERIFICATION_ACTIVITY = 'verification_activity', 'Verification Activity'
        ACCOUNT_STATUS = 'account_status', 'Account Status'
        SECURITY_ALERT = 'security_alert', 'Security Alert'
    
    class NotificationStatus(models.TextChoices):
        UNREAD = 'unread', 'Unread'
        READ = 'read', 'Read'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        'Organization',
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    notification_type = models.CharField(
        max_length=50,
        choices=NotificationType.choices
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=NotificationStatus.choices,
        default=NotificationStatus.UNREAD
    )
    related_object_id = models.UUIDField(null=True, blank=True)
    related_object_type = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    read_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'issuer_notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['organization', 'status']),
            models.Index(fields=['notification_type']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.get_notification_type_display()} - {self.organization.name}"
    
    def mark_as_read(self):
        """Mark notification as read."""
        if self.status == self.NotificationStatus.UNREAD:
            self.status = self.NotificationStatus.READ
            self.read_at = timezone.now()
            self.save()
