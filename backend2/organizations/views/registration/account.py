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

from ..models import (
    Organization, OrganizationMember, OrganizationType,
    OTPVerification, RegistrationDocument, RegistrationAuditLog
)
from identity.services.identity_service import IdentityService
from identity.services.registration_service import complete_user_registration
from common.crypto_utils import generate_key_pair, generate_did

User = get_user_model()
logger = logging.getLogger(__name__)



class RegistrationRateThrottle(AnonRateThrottle):
    """Limit account creation to 10 attempts per hour per IP."""
    rate = '10/hour'


# Registration role constants
ROLE_ISSUER = 'issuer'
ROLE_VERIFIER = 'verifier'
ROLE_CHOICES = [ROLE_ISSUER, ROLE_VERIFIER]

# Verification type constants
VERIFICATION_MANUAL = 'manual'
VERIFICATION_AUTOMATED = 'automated'


class AccountCreationView(APIView):
    """
    POST /api/register/account-creation
    Step 1: Create user account
    """
    permission_classes = [AllowAny]
    throttle_classes = [RegistrationRateThrottle]

    @transaction.atomic
    def post(self, request):
        try:
            data = request.data
            logger.info("Processing account creation request")
            
            registration_role = data.get('registration_role', ROLE_ISSUER).lower()
            
            # Validate role
            if registration_role not in ROLE_CHOICES:
                return Response({
                    "success": False,
                    "error": f"Invalid role. Must be: {', '.join(ROLE_CHOICES)}",
                    "field": "registration_role"
                }, status=status.HTTP_400_BAD_REQUEST)

            # Validate required fields
            email = data.get('email', '').lower()
            full_name = data.get('full_name')
            phone_number = data.get('phone_number')
            password = data.get('password')
            organization_role = data.get('organization_role')

            if not all([email, full_name, phone_number, password, organization_role]):
                missing = []
                if not email: missing.append('email')
                if not full_name: missing.append('full_name')
                if not phone_number: missing.append('phone_number')
                if not password: missing.append('password')
                if not organization_role: missing.append('organization_role')
                
                return Response({
                    "success": False,
                    "error": "Missing required fields",
                    "missing_fields": missing,
                    "required": ["email", "full_name", "phone_number", "password", "organization_role"]
                }, status=status.HTTP_400_BAD_REQUEST)

            # Block public emails (only in production)
            if not settings.DEBUG:
                public_domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com']
                email_domain = email.split('@')[1] if '@' in email else ''
                if email_domain in public_domains:
                    return Response({
                        "success": False,
                        "error": "Please use official organization email",
                        "field": "email",
                        "message": f"Public email domains ({', '.join(public_domains)}) are not allowed"
                    }, status=status.HTTP_400_BAD_REQUEST)
            
            # Verify phone number format (E.164)
            phone_pattern = re.compile(r'^\+?[1-9]\d{1,14}$')
            if not phone_pattern.match(phone_number):
                return Response({
                    "success": False,
                    "error": "Invalid phone number format. Use E.164 format (e.g. +1234567890)",
                    "field": "phone_number"
                }, status=status.HTTP_400_BAD_REQUEST)

            # Verify email OTP
            verified_otp = OTPVerification.objects.filter(
                contact_value=email,
                verification_type='email',
                status='verified'
            ).order_by('-verified_at').first()
            
            if not verified_otp:
                return Response({
                    "success": False,
                    "error": "Email address has not been verified.",
                    "field": "email"
                }, status=status.HTTP_400_BAD_REQUEST)

            # Check email uniqueness
            if User.objects.filter(email=email).exists():
                return Response({
                    "success": False,
                    "error": "Email already registered",
                    "field": "email"
                }, status=status.HTTP_400_BAD_REQUEST)

            # Generate unique username if needed
            base_username = email.split('@')[0]
            username = base_username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
            
            user = IdentityService().create_base_user(
                email=email,
                username=username,
                password=password
            )
            
            # Store full name by splitting into first_name and last_name
            name_parts = full_name.strip().split(maxsplit=1)
            user.first_name = name_parts[0] if len(name_parts) > 0 else ''
            user.last_name = name_parts[1] if len(name_parts) > 1 else ''
            user.phone_number = phone_number
            user.role = registration_role
            user.is_active = True
            user.save()
            logger.info(f"User created successfully: {user.id}")

            # Generate JWT token for authenticated requests
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)
            refresh_token = str(refresh)

            response = Response({
                "success": True,
                "message": "Account created successfully",
                "data": {
                    "user_id": str(user.id),
                    "email": email,
                    "phone_number": phone_number,
                    "registration_role": registration_role,
                    "access_token": access_token,
                    "refresh_token": refresh_token
                },
                "next_step": "Organization Details"
            }, status=status.HTTP_201_CREATED)

            response.set_cookie(
                key='access_token',
                value=access_token,
                max_age=3600,  # 1 hour
                httponly=True,
                secure=not settings.DEBUG,
                samesite='Lax'
            )
            response.set_cookie(
                key='refresh_token',
                value=refresh_token,
                max_age=7*24*3600,
                httponly=True,
                secure=not settings.DEBUG,
                samesite='Lax'
            )

            return response
            
        except Exception as e:
            logger.error(f"Error creating account: {str(e)}", exc_info=True)
            return Response({
                "success": False,
                "error": str(e),
                "error_type": type(e).__name__,
                "detail": f"{type(e).__name__}: {str(e)}"
            }, status=status.HTTP_400_BAD_REQUEST)


