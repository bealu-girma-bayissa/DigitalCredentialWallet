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



class IssuerLandingView(APIView):
    """
    GET /api/register/issuer/landing
    Public landing page info for issuer registration
    """
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            "title": "Register as Issuer",
            "description": "Organizations can issue verified digital documents",
            "steps": [
                "Account Creation",
                "Organization Details",
                "Use Case Definition",
                "Authorization Confirmation",
                "Application Submission",
                "Admin Review",
                "Verification",
                "Legal Agreement",
                "API Access",
                "Go Live"
            ],
            "benefits": [
                "Issue verified digital credentials",
                "Secure document management",
                "API integration",
                "Audit trail",
                "Global reach"
            ]
        }, status=status.HTTP_200_OK)


class VerifierLandingView(APIView):
    """
    GET /api/register/verifier/landing
    Public landing page info for verifier registration
    """
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            "title": "Register as Verifier",
            "description": "Organizations can verify digital credentials",
            "verification_types": [
                {
                    "type": "manual",
                    "title": "Manual Verification",
                    "description": "Verify documents occasionally without API",
                    "requires_registration": False
                },
                {
                    "type": "automated",
                    "title": "Automated Verification",
                    "description": "Bulk or automated verification via API",
                    "requires_registration": True
                }
            ],
            "steps": [
                "Choose Verification Type",
                "Account Creation",
                "Organization Details",
                "Use Case Definition",
                "Authorization Confirmation",
                "Application Submission",
                "Admin Review",
                "Verification",
                "Legal Agreement",
                "API Access",
                "Go Live"
            ],
            "benefits": [
                "Verify authentic credentials",
                "Automated verification flow",
                "Secure API integration",
                "Audit trail",
                "Real-time verification"
            ]
        }, status=status.HTTP_200_OK)

