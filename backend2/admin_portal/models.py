"""
Admin Portal Models

Tracks admin actions, notifications, and platform statistics.
"""

import uuid
from django.db import models
from django.utils import timezone
from django.conf import settings


class AdminNotification(models.Model):
    """
    Notifications for admin users about platform events.
    """
    
    class NotificationType(models.TextChoices):
        ISSUER_APPLICATION = 'issuer_application', 'New Issuer Application'
        ISSUER_APPROVED = 'issuer_approved', 'Issuer Approved'
        ISSUER_REVOKED = 'issuer_revoked', 'Issuer Revoked'
        CREDENTIAL_REVOKED = 'credential_revoked', 'Credential Revoked'
        VERIFICATION_ANOMALY = 'verification_anomaly', 'Verification Anomaly'
        SYSTEM_ALERT = 'system_alert', 'System Alert'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    admin_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='admin_notifications'
    )
    notification_type = models.CharField(
        max_length=50,
        choices=NotificationType.choices
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    related_object_id = models.UUIDField(null=True, blank=True)
    related_object_type = models.CharField(max_length=50, null=True, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'admin_notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['admin_user', 'is_read']),
            models.Index(fields=['notification_type']),
        ]


class AdminAuditLog(models.Model):
    """
    Audit log for all admin actions.
    """
    
    class ActionType(models.TextChoices):
        ISSUER_APPROVED = 'issuer_approved', 'Issuer Approved'
        ISSUER_REVOKED = 'issuer_revoked', 'Issuer Revoked'
        ISSUER_SUSPENDED = 'issuer_suspended', 'Issuer Suspended'
        USER_SUSPENDED = 'user_suspended', 'User Suspended'
        USER_REACTIVATED = 'user_reactivated', 'User Reactivated'
        CREDENTIAL_SUSPENDED = 'credential_suspended', 'Credential Suspended'
        SYSTEM_CONFIG_CHANGED = 'system_config_changed', 'System Config Changed'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    admin_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='admin_audit_logs'
    )
    action_type = models.CharField(
        max_length=50,
        choices=ActionType.choices
    )
    description = models.TextField()
    related_object_id = models.UUIDField(null=True, blank=True)
    related_object_type = models.CharField(max_length=50, null=True, blank=True)
    changes = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'admin_audit_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['admin_user', 'action_type']),
            models.Index(fields=['created_at']),
        ]


class PlatformStatistics(models.Model):
    """
    Daily platform statistics snapshot.
    """
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    date = models.DateField(default=timezone.now, unique=True)
    
    # Issuer stats
    total_issuers = models.IntegerField(default=0)
    active_issuers = models.IntegerField(default=0)
    pending_issuers = models.IntegerField(default=0)
    revoked_issuers = models.IntegerField(default=0)
    
    # Credential stats
    total_credentials_issued = models.IntegerField(default=0)
    active_credentials = models.IntegerField(default=0)
    revoked_credentials = models.IntegerField(default=0)
    expired_credentials = models.IntegerField(default=0)
    
    # Verification stats
    total_verifications = models.IntegerField(default=0)
    successful_verifications = models.IntegerField(default=0)
    failed_verifications = models.IntegerField(default=0)
    
    # User stats
    total_holders = models.IntegerField(default=0)
    total_verifiers = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'platform_statistics'
        ordering = ['-date']


class UserNotification(models.Model):
    """
    Notifications sent by admins to users (holders, issuers, verifiers).
    """
    
    class NotificationStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        SENT = 'sent', 'Sent'
        FAILED = 'failed', 'Failed'
    
    class RecipientType(models.TextChoices):
        ALL_USERS = 'all_users', 'All Users'
        ALL_HOLDERS = 'all_holders', 'All Holders'
        ALL_ISSUERS = 'all_issuers', 'All Issuers'
        ALL_VERIFIERS = 'all_verifiers', 'All Verifiers'
        SPECIFIC_USER = 'specific_user', 'Specific User'
        SPECIFIC_ORGANIZATION = 'specific_organization', 'Specific Organization'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    admin_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_notifications'
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    recipient_type = models.CharField(
        max_length=50,
        choices=RecipientType.choices
    )
    # For specific recipients
    target_user_id = models.UUIDField(null=True, blank=True)
    target_organization_id = models.UUIDField(null=True, blank=True)
    
    status = models.CharField(
        max_length=20,
        choices=NotificationStatus.choices,
        default=NotificationStatus.PENDING
    )
    recipients_count = models.IntegerField(default=0)
    sent_count = models.IntegerField(default=0)
    failed_count = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(default=timezone.now)
    sent_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'user_notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['admin_user', 'status']),
            models.Index(fields=['recipient_type']),
        ]


class UserNotificationRecipient(models.Model):
    """
    Track individual notification recipients.
    """
    
    class DeliveryStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        DELIVERED = 'delivered', 'Delivered'
        READ = 'read', 'Read'
        FAILED = 'failed', 'Failed'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    notification = models.ForeignKey(
        UserNotification,
        on_delete=models.CASCADE,
        related_name='recipients'
    )
    recipient_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_notifications'
    )
    status = models.CharField(
        max_length=20,
        choices=DeliveryStatus.choices,
        default=DeliveryStatus.PENDING
    )
    delivered_at = models.DateTimeField(null=True, blank=True)
    read_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'user_notification_recipients'
        unique_together = [['notification', 'recipient_user']]
        indexes = [
            models.Index(fields=['recipient_user', 'status']),
        ]
