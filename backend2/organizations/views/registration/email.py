import uuid
import os
import re
import logging
import random
import string
from datetime import timedelta
# pyrefly: ignore [missing-import]
from django.conf import settings
# pyrefly: ignore [missing-import]
from django.utils import timezone
from django.db import transaction
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.throttling import AnonRateThrottle

from ...models import (
    Organization, OrganizationMember, OrganizationType,
    OTPVerification, RegistrationDocument, RegistrationAuditLog
)
from identity.services.identity_service import IdentityService
from identity.services.registration_service import complete_user_registration
from common.crypto_utils import generate_key_pair, generate_did

User = get_user_model()
logger = logging.getLogger(__name__)



class RequestEmailVerificationView(APIView):
    """
    POST /api/register/request-email-verification
    Step 0: Request email verification OTP
    """
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').lower().strip()
        
        if not email:
            return Response({
                "success": False,
                "error": "Email is required",
                "field": "email"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate email format
        if not self._validate_email(email):
            return Response({
                "success": False,
                "error": "Invalid email format",
                "field": "email"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check if email already registered
        if User.objects.filter(email=email).exists():
            return Response({
                "success": False,
                "error": "Email already registered",
                "field": "email"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Generate OTP
        otp_code = self._generate_otp()
        
        # Create temporary user for OTP tracking (not yet fully registered)
        try:
            # Check if there's pending OTP for this email
            pending_otp = OTPVerification.objects.filter(
                contact_value=email,
                verification_type='email',
                status='pending'
            ).first()
            
            if pending_otp:
                # Update existing pending OTP
                pending_otp.otp_code = otp_code
                pending_otp.attempts = 0
                pending_otp.created_at = timezone.now()
                pending_otp.save()
            else:
                # Create placeholder user for OTP
                temp_user = User.objects.create_user(
                    email=email,
                    password='TEMP_PLACEHOLDER'
                )
                temp_user.is_active = False
                temp_user.save()
                
                OTPVerification.objects.create(
                    user=temp_user,
                    verification_type='email',
                    contact_value=email,
                    otp_code=otp_code
                )

            # Send OTP email
            self._send_otp_email(email, otp_code)

            return Response({
                "success": True,
                "message": "OTP sent to email. Valid for 10 minutes.",
                "data": {
                    "email": email,
                    "otp_expiry_minutes": 10
                }
            }, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error sending OTP: {str(e)}")
            return Response({
                "success": False,
                "error": "Failed to send verification email",
                "detail": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def _validate_email(self, email):
        import re
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None

    def _generate_otp(self):
        import random
        return ''.join([str(random.randint(0, 9)) for _ in range(6)])

    def _send_otp_email(self, email, otp_code):
        try:
            subject = 'Email Verification OTP'
            message = f"""
Hello,

Your email verification code is: {otp_code}

This code will expire in 10 minutes.

If you didn't request this, please ignore this email.

Best regards,
Digital Credential Wallet Team
"""
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception as e:
            logger.error(f"Failed to send OTP email to {email}: {str(e)}")
            raise


class VerifyEmailView(APIView):
    """
    POST /api/register/verify-email
    Step 0b: Verify email OTP before account creation
    """
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').lower().strip()
        otp_code = request.data.get('otp_code', '').strip()

        if not email or not otp_code:
            return Response({
                "success": False,
                "error": "Email and OTP code are required",
                "required": ["email", "otp_code"]
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Find OTP record
            otp_record = OTPVerification.objects.get(
                contact_value=email,
                verification_type='email',
                status='pending'
            )

            # Check if OTP expired (10 minutes)
            otp_age = (timezone.now() - otp_record.created_at).total_seconds() / 60
            if otp_age > 10:
                otp_record.status = 'expired'
                otp_record.save()
                return Response({
                    "success": False,
                    "error": "OTP has expired. Please request a new one.",
                    "field": "otp_code"
                }, status=status.HTTP_400_BAD_REQUEST)

            # Check max attempts
            if otp_record.attempts >= otp_record.max_attempts:
                otp_record.status = 'expired'
                otp_record.save()
                return Response({
                    "success": False,
                    "error": "Maximum OTP attempts exceeded. Please request a new one.",
                    "field": "otp_code"
                }, status=status.HTTP_400_BAD_REQUEST)

            # Verify OTP
            if otp_record.otp_code != otp_code:
                otp_record.attempts += 1
                otp_record.save()
                return Response({
                    "success": False,
                    "error": "Invalid OTP code",
                    "field": "otp_code",
                    "attempts_remaining": otp_record.max_attempts - otp_record.attempts
                }, status=status.HTTP_400_BAD_REQUEST)

            # Mark as verified
            otp_record.status = 'verified'
            otp_record.save()

            return Response({
                "success": True,
                "message": "Email verified successfully. You can now create your account.",
                "data": {
                    "email": email,
                    "verified": True
                }
            }, status=status.HTTP_200_OK)

        except OTPVerification.DoesNotExist:
            return Response({
                "success": False,
                "error": "No pending OTP found for this email. Please request verification first.",
                "field": "email"
            }, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({
                "success": False,
                "error": "Verification failed",
                "detail": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

