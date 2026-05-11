"""
Issuer Notification Views

API views for issuer notification management.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.db.models import Q

from organizations.models import IssuerNotification, Organization, OrganizationMember
from organizations.serializers import (
    IssuerNotificationSerializer,
    IssuerNotificationListSerializer,
)


class IssuerNotificationViewSet(viewsets.ViewSet):
    """
    ViewSet for issuer notification management.
    
    Endpoints:
    - GET /issuer/notifications/ - List notifications
    - GET /issuer/notifications/unread-count/ - Get unread count
    - POST /issuer/notifications/{id}/mark-read/ - Mark as read
    - POST /issuer/notifications/mark-all-read/ - Mark all as read
    - DELETE /issuer/notifications/{id}/ - Delete notification
    """
    
    permission_classes = [IsAuthenticated]
    
    def get_issuer_organization(self, request):
        """Get the issuer organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['issuer_staff', 'manager']
        ).first()
        
        if not membership:
            return None
        
        return membership.organization
    
    def list(self, request):
        """List notifications for the issuer."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        limit = int(request.query_params.get('limit', 20))
        offset = int(request.query_params.get('offset', 0))
        
        notifications = IssuerNotification.objects.filter(
            organization=organization
        ).order_by('-created_at')[offset:offset + limit]
        
        total_count = IssuerNotification.objects.filter(
            organization=organization
        ).count()
        
        serializer = IssuerNotificationListSerializer(notifications, many=True)
        
        return Response({
            'count': total_count,
            'results': serializer.data
        }, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['get'], url_path='unread-count')
    def unread_count(self, request):
        """Get unread notification count."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        unread_count = IssuerNotification.objects.filter(
            organization=organization,
            status=IssuerNotification.NotificationStatus.UNREAD
        ).count()
        
        return Response({
            'unread_count': unread_count
        }, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['post'], url_path='mark-read')
    def mark_read(self, request, pk=None):
        """Mark a notification as read."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        notification = get_object_or_404(
            IssuerNotification,
            id=pk,
            organization=organization
        )
        
        notification.mark_as_read()
        serializer = IssuerNotificationSerializer(notification)
        
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['post'], url_path='mark-all-read')
    def mark_all_read(self, request):
        """Mark all notifications as read."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        unread_notifications = IssuerNotification.objects.filter(
            organization=organization,
            status=IssuerNotification.NotificationStatus.UNREAD
        )
        
        count = unread_notifications.count()
        
        for notification in unread_notifications:
            notification.mark_as_read()
        
        return Response({
            'marked_as_read': count
        }, status=status.HTTP_200_OK)
    
    def destroy(self, request, pk=None):
        """Delete a notification."""
        organization = self.get_issuer_organization(request)
        
        if not organization:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        notification = get_object_or_404(
            IssuerNotification,
            id=pk,
            organization=organization
        )
        
        notification.delete()
        
        return Response(status=status.HTTP_204_NO_CONTENT)
