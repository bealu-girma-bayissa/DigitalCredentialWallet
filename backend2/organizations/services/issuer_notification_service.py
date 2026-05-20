"""
Issuer Notification Service

Service for managing issuer notifications.
"""

from typing import Dict, Any, List
from django.utils import timezone
from organizations.models import IssuerNotification, Organization


class IssuerNotificationService:
    """Service for managing issuer notifications."""
    
    @staticmethod
    def create_notification(
        organization: Organization,
        notification_type: str,
        title: str,
        message: str,
        related_object_id: str = None,
        related_object_type: str = None
    ) -> IssuerNotification:
        """
        Create a new notification for an issuer.
        
        Args:
            organization: The issuer organization
            notification_type: Type of notification
            title: Notification title
            message: Notification message
            related_object_id: Optional ID of related object
            related_object_type: Optional type of related object
            
        Returns:
            Created IssuerNotification instance
        """
        notification = IssuerNotification.objects.create(
            organization=organization,
            notification_type=notification_type,
            title=title,
            message=message,
            related_object_id=related_object_id,
            related_object_type=related_object_type,
            status=IssuerNotification.NotificationStatus.UNREAD
        )
        return notification
    
    @staticmethod
    def notify_credential_issued(
        organization: Organization,
        credential_id: str,
        credential_title: str,
        holder_name: str = None
    ) -> IssuerNotification:
        """
        Create a notification when a credential is issued.
        
        Args:
            organization: The issuer organization
            credential_id: ID of the issued credential
            credential_title: Title of the credential
            holder_name: Name of the credential holder
            
        Returns:
            Created notification
        """
        title = f"Credential Issued: {credential_title}"
        message = f"A new credential '{credential_title}' has been issued"
        if holder_name:
            message += f" to {holder_name}"
        
        return IssuerNotificationService.create_notification(
            organization=organization,
            notification_type=IssuerNotification.NotificationType.CREDENTIAL_ISSUED,
            title=title,
            message=message,
            related_object_id=credential_id,
            related_object_type='credential'
        )
    
    @staticmethod
    def notify_credential_revoked(
        organization: Organization,
        credential_id: str,
        credential_title: str,
        reason: str = None
    ) -> IssuerNotification:
        """
        Create a notification when a credential is revoked.
        
        Args:
            organization: The issuer organization
            credential_id: ID of the revoked credential
            credential_title: Title of the credential
            reason: Reason for revocation
            
        Returns:
            Created notification
        """
        title = f"Credential Revoked: {credential_title}"
        message = f"The credential '{credential_title}' has been revoked"
        if reason:
            message += f" - Reason: {reason}"
        
        return IssuerNotificationService.create_notification(
            organization=organization,
            notification_type=IssuerNotification.NotificationType.CREDENTIAL_REVOKED,
            title=title,
            message=message,
            related_object_id=credential_id,
            related_object_type='credential'
        )
    
    @staticmethod
    def notify_bulk_job_complete(
        organization: Organization,
        job_id: str,
        total_count: int,
        success_count: int,
        failure_count: int = 0
    ) -> IssuerNotification:
        """
        Create a notification when a bulk job completes.
        
        Args:
            organization: The issuer organization
            job_id: ID of the bulk job
            total_count: Total credentials in the job
            success_count: Number of successful issuances
            failure_count: Number of failed issuances
            
        Returns:
            Created notification
        """
        title = "Bulk Issuance Job Complete"
        message = f"Bulk job completed: {success_count}/{total_count} credentials issued successfully"
        if failure_count > 0:
            message += f" ({failure_count} failed)"
        
        return IssuerNotificationService.create_notification(
            organization=organization,
            notification_type=IssuerNotification.NotificationType.BULK_JOB_COMPLETE,
            title=title,
            message=message,
            related_object_id=job_id,
            related_object_type='bulk_job'
        )
    
    @staticmethod
    def notify_verification_activity(
        organization: Organization,
        credential_id: str,
        credential_title: str,
        verifier_name: str = None
    ) -> IssuerNotification:
        """
        Create a notification when a credential is verified.
        
        Args:
            organization: The issuer organization
            credential_id: ID of the verified credential
            credential_title: Title of the credential
            verifier_name: Name of the verifier
            
        Returns:
            Created notification
        """
        title = f"Credential Verified: {credential_title}"
        message = f"Your credential '{credential_title}' has been verified"
        if verifier_name:
            message += f" by {verifier_name}"
        
        return IssuerNotificationService.create_notification(
            organization=organization,
            notification_type=IssuerNotification.NotificationType.VERIFICATION_ACTIVITY,
            title=title,
            message=message,
            related_object_id=credential_id,
            related_object_type='credential'
        )
    
    @staticmethod
    def notify_account_status_change(
        organization: Organization,
        status: str,
        message: str
    ) -> IssuerNotification:
        """
        Create a notification for account status changes.
        
        Args:
            organization: The issuer organization
            status: New status
            message: Status change message
            
        Returns:
            Created notification
        """
        title = f"Account Status: {status.title()}"
        
        return IssuerNotificationService.create_notification(
            organization=organization,
            notification_type=IssuerNotification.NotificationType.ACCOUNT_STATUS,
            title=title,
            message=message
        )
    
    @staticmethod
    def notify_security_alert(
        organization: Organization,
        alert_type: str,
        message: str
    ) -> IssuerNotification:
        """
        Create a security alert notification.
        
        Args:
            organization: The issuer organization
            alert_type: Type of security alert
            message: Alert message
            
        Returns:
            Created notification
        """
        title = f"Security Alert: {alert_type}"
        
        return IssuerNotificationService.create_notification(
            organization=organization,
            notification_type=IssuerNotification.NotificationType.SECURITY_ALERT,
            title=title,
            message=message
        )
    
    @staticmethod
    def get_unread_count(organization: Organization) -> int:
        """
        Get count of unread notifications.
        
        Args:
            organization: The issuer organization
            
        Returns:
            Count of unread notifications
        """
        return IssuerNotification.objects.filter(
            organization=organization,
            status=IssuerNotification.NotificationStatus.UNREAD
        ).count()
    
    @staticmethod
    def mark_as_read(notification_id: str) -> IssuerNotification:
        """
        Mark a notification as read.
        
        Args:
            notification_id: ID of the notification
            
        Returns:
            Updated notification
        """
        notification = IssuerNotification.objects.get(id=notification_id)
        notification.mark_as_read()
        return notification
    
    @staticmethod
    def mark_all_as_read(organization: Organization) -> int:
        """
        Mark all notifications as read for an organization.
        
        Args:
            organization: The issuer organization
            
        Returns:
            Count of marked notifications
        """
        unread = IssuerNotification.objects.filter(
            organization=organization,
            status=IssuerNotification.NotificationStatus.UNREAD
        )
        count = unread.count()
        for notification in unread:
            notification.mark_as_read()
        return count
    
    @staticmethod
    def delete_notification(notification_id: str) -> None:
        """
        Delete a notification.
        
        Args:
            notification_id: ID of the notification
        """
        IssuerNotification.objects.filter(id=notification_id).delete()
    
    @staticmethod
    def get_notifications(
        organization: Organization,
        limit: int = 50,
        offset: int = 0
    ) -> Dict[str, Any]:
        """
        Get paginated notifications for an organization.
        
        Args:
            organization: The issuer organization
            limit: Number of notifications to return
            offset: Offset for pagination
            
        Returns:
            Dictionary with count and results
        """
        total_count = IssuerNotification.objects.filter(
            organization=organization
        ).count()
        
        notifications = IssuerNotification.objects.filter(
            organization=organization
        ).order_by('-created_at')[offset:offset + limit]
        
        return {
            'count': total_count,
            'results': notifications
        }
