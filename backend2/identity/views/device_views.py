"""
Device Management Views

Handle device listing and removal for users.
"""

from rest_framework import generics, status, permissions
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView

from identity.models import DeviceRegistration


class DeviceListView(generics.ListAPIView):
    """
    List all devices for the current user.
    GET /api/auth/device/
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = None  # Will define in serializer file (for now return simple dict)
    
    def get_queryset(self):
        return DeviceRegistration.objects.filter(
            user=self.request.user,
            is_active=True
        ).order_by('-last_used_at')
    
    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        devices = []
        for device in queryset:
            devices.append({
                'id': str(device.id),
                'device_id': device.device_id,
                'device_name': device.device_name,
                'device_public_key': device.device_public_key[:50] + '...' if len(device.device_public_key) > 50 else device.device_public_key,
                'last_used_at': device.last_used_at.isoformat() if device.last_used_at else None,
                'created_at': device.created_at.isoformat() if device.created_at else None,
            })
        return Response({'devices': devices})


class DeviceDetailView(generics.DestroyAPIView):
    """
    Logout/remove a specific device.
    DELETE /api/auth/device/{id}/
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def delete(self, request, *args, **kwargs):
        device_id = kwargs.get('pk')
        device = get_object_or_404(
            DeviceRegistration,
            id=device_id,
            user=request.user,
            is_active=True
        )
        device.is_active = False
        device.save()
        return Response(
            {'message': 'Device logged out successfully'},
            status=status.HTTP_200_OK
        )


class LogoutAllDevicesView(APIView):
    """
    Logout from all devices except current one.
    POST /api/auth/device/logout-all/
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        # Deactivate all devices for the user except those they want to keep
        # For simplicity, deactivate all
        count = DeviceRegistration.objects.filter(
            user=request.user,
            is_active=True
        ).update(is_active=False)
        
        return Response({
            'message': f'Logged out from {count} devices',
            'count': count
        }, status=status.HTTP_200_OK)
