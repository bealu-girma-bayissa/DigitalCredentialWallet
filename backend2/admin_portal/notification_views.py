"""
Admin Notification Views

Handles sending notifications to users (holders, issuers, verifiers).
"""

from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Q

from identity.models import User
from organizations.models import Organization
from .models import UserNotification, UserNotificationRecipient
from .serializers import UserNotificationSerializer, UserNotificationRecipientSerializer
from .permissions import IsAdmin


class UserNotificationViewSet(viewsets.ModelViewSet):
    """ViewSet for managing user notifications"""
    
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = UserNotificationSerializer
    queryset = UserNotification.objects.all()
    
    def get_queryset(self):
        """Filter notifications by admin user"""
        return UserNotification.objects.filter(admin_user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        """Create and send a notification"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Create notification
        notification = UserNotification.objects.create(
            admin_user=request.user,
            title=serializer.validated_data['title'],
            message=serializer.validated_data['message'],
            recipient_type=serializer.validated_data['recipient_type'],
            target_user_id=serializer.validated_data.get('target_user_id'),
            target_organization_id=serializer.validated_data.get('target_organization_id'),
        )
        
        # Get recipients based on recipient_type
        recipients = self._get_recipients(notification)
        
        # Create recipient records
        for user in recipients:
            UserNotificationRecipient.objects.create(
                notification=notification,
                recipient_user=user,
                status='delivered',
                delivered_at=timezone.now()
            )
        
        # Update notification counts
        notification.recipients_count = len(recipients)
        notification.sent_count = len(recipients)
        notification.status = 'sent'
        notification.sent_at = timezone.now()
        notification.save()
        
        return Response(
            UserNotificationSerializer(notification).data,
            status=status.HTTP_201_CREATED
        )
    
    def _get_recipients(self, notification):
        """Get list of users to receive the notification"""
        recipient_type = notification.recipient_type
        
        if recipient_type == 'all_users':
            return User.objects.filter(is_active=True)
        
        elif recipient_type == 'all_holders':
            return User.objects.filter(role='holder', is_active=True)
        
        elif recipient_type == 'all_issuers':
            return User.objects.filter(role='issuer', is_active=True)
        
        elif recipient_type == 'all_verifiers':
            return User.objects.filter(role='verifier', is_active=True)
        
        elif recipient_type == 'specific_user':
            if notification.target_user_id:
                try:
                    return [User.objects.get(id=notification.target_user_id)]
                except User.DoesNotExist:
                    return []
            return []
        
        elif recipient_type == 'specific_organization':
            if notification.target_organization_id:
                try:
                    org = Organization.objects.get(id=notification.target_organization_id)
                    return User.objects.filter(
                        organization_id=org.id,
                        is_active=True
                    )
                except Organization.DoesNotExist:
                    return []
            return []
        
        return []
    
    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        """Mark a notification as read"""
        try:
            recipient = UserNotificationRecipient.objects.get(
                notification_id=pk,
                recipient_user=request.user
            )
            recipient.status = 'read'
            recipient.read_at = timezone.now()
            recipient.save()
            
            return Response({'message': 'Notification marked as read'})
        except UserNotificationRecipient.DoesNotExist:
            return Response(
                {'error': 'Notification not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['get'])
    def my_notifications(self, request):
        """Get notifications for the current user"""
        notifications = UserNotificationRecipient.objects.filter(
            recipient_user=request.user
        ).select_related('notification').order_by('-notification__created_at')
        
        serializer = UserNotificationRecipientSerializer(notifications, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        """Get count of unread notifications for current user"""
        count = UserNotificationRecipient.objects.filter(
            recipient_user=request.user,
            status__in=['pending', 'delivered']
        ).count()
        
        return Response({'unread_count': count})


class NotificationRecipientViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for viewing notification recipients"""
    
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = UserNotificationRecipientSerializer
    
    def get_queryset(self):
        """Get recipients for notifications created by this admin"""
        notification_id = self.request.query_params.get('notification_id')
        if notification_id:
            return UserNotificationRecipient.objects.filter(
                notification__admin_user=self.request.user,
                notification_id=notification_id
            )
        return UserNotificationRecipient.objects.filter(
            notification__admin_user=self.request.user
        )
