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
import base64
import qrcode
import io
from .two_factor_utils import (
    generate_totp_secret,
    get_totp_uri,
    verify_totp_code,
    generate_backup_codes,
    hash_backup_code,
    verify_backup_code,
)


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
        """Enable 2FA - generate secret and QR code"""
        user = request.user
        
        # Generate secret
        secret = generate_totp_secret()
        
        # Generate QR code
        totp_uri = get_totp_uri(secret, user.email)
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(totp_uri)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        
        # Convert to base64
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        qr_code_base64 = base64.b64encode(buffer.getvalue()).decode()
        
        # Store secret temporarily in cache for verification (valid for 10 minutes)
        cache_challenge(user.id, {'secret': secret}, timeout=600)
        
        return Response({
            'qrCode': f'data:image/png;base64,{qr_code_base64}',
            'secret': secret,
        })


class AdminTwoFactorVerifyView(APIView):
    """Verify two-factor authentication code and complete setup"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        """Verify 2FA code and enable 2FA"""
        user = request.user
        code = request.data.get('code')
        
        if not code:
            return Response(
                {'error': 'Verification code is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Retrieve cached secret
        challenge_data = get_cached_challenge(user.id)
        if not challenge_data:
            return Response(
                {'error': 'Session expired. Please restart 2FA setup'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        secret = challenge_data.get('secret')
        
        # Verify TOTP code
        if not verify_totp_code(secret, code):
            return Response(
                {'error': 'Invalid verification code'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Enable 2FA
        user.two_factor_enabled = True
        user.two_factor_secret = secret
        
        # Generate and store backup codes (hashed)
        backup_codes = generate_backup_codes(10)
        hashed_codes = [hash_backup_code(code) for code in backup_codes]
        user.two_factor_backup_codes = hashed_codes
        
        user.save()
        
        # Clear challenge
        clear_cached_challenge(user.id)
        
        return Response({
            'message': '2FA enabled successfully',
            'backupCodes': backup_codes,  # Plain codes shown once
        })


class AdminTwoFactorDisableView(APIView):
    """Disable two-factor authentication"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        """Disable 2FA"""
        user = request.user
        
        # Optionally require password confirmation
        password = request.data.get('password')
        if password and not user.check_password(password):
            return Response(
                {'error': 'Password confirmation failed'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Disable 2FA
        user.two_factor_enabled = False
        user.two_factor_secret = None
        user.two_factor_backup_codes = []
        user.save()
        
        return Response({'message': '2FA disabled successfully'})
