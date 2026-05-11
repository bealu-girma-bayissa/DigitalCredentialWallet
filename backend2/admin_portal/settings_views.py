"""
Admin Settings Views

Handles admin profile, security, and notification settings.
"""

from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from identity.models import User
from .permissions import IsAdmin
from .serializers import AdminProfileSerializer


class AdminProfileView(generics.RetrieveUpdateAPIView):
    """Get and update admin profile"""
    permission_classes = [IsAuthenticated, IsAdmin]
    serializer_class = AdminProfileSerializer
    
    def get_object(self):
        return self.request.user


class AdminNotificationPreferencesView(APIView):
    """Get and update notification preferences"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get notification preferences"""
        preferences = {
            'emailOnNewIssuer': True,
            'emailOnCredentialIssued': True,
            'emailOnVerification': True,
            'emailOnUserActivity': False,
            'emailOnSecurityAlert': True,
            'smsOnSecurityAlert': True,
            'pushNotifications': True,
        }
        return Response(preferences)
    
    def patch(self, request):
        """Update notification preferences"""
        # In a real implementation, save to database
        return Response(request.data)


class AdminSecuritySettingsView(APIView):
    """Get and update security settings"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get security settings"""
        settings = {
            'twoFactorEnabled': False,
            'lastPasswordChange': '2024-05-01',
            'loginAttempts': 0,
            'sessionTimeout': 30,
            'ipWhitelist': False,
        }
        return Response(settings)
    
    def patch(self, request):
        """Update security settings"""
        # In a real implementation, save to database
        return Response(request.data)


class AdminActiveSessionsView(APIView):
    """Get active sessions"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get active sessions"""
        sessions = [
            {
                'id': 'session-1',
                'device': 'Chrome',
                'browser': 'Windows',
                'ipAddress': '192.168.1.100',
                'lastActive': '2024-05-10T16:00:00Z',
                'isCurrent': True,
            }
        ]
        return Response(sessions)


class AdminPasswordChangeView(APIView):
    """Change admin password"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        """Change password"""
        current_password = request.data.get('currentPassword')
        new_password = request.data.get('newPassword')
        
        user = request.user
        
        # Verify current password
        if not user.check_password(current_password):
            return Response(
                {'error': 'Current password is incorrect'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Set new password
        user.set_password(new_password)
        user.save()
        
        return Response({'message': 'Password changed successfully'})


class AdminTwoFactorEnableView(APIView):
    """Enable two-factor authentication"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        """Enable 2FA"""
        # In a real implementation, generate QR code and secret
        return Response({
            'qrCode': 'data:image/png;base64,...',
            'secret': 'JBSWY3DPEBLW64TMMQ======'
        })


class AdminTwoFactorVerifyView(APIView):
    """Verify two-factor authentication code"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        """Verify 2FA code"""
        code = request.data.get('code')
        
        # In a real implementation, verify the code
        return Response({
            'message': '2FA enabled successfully',
            'backupCodes': ['XXXX-XXXX', 'YYYY-YYYY', 'ZZZZ-ZZZZ']
        })


class AdminTwoFactorDisableView(APIView):
    """Disable two-factor authentication"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        """Disable 2FA"""
        # In a real implementation, disable 2FA
        return Response({'message': '2FA disabled successfully'})
