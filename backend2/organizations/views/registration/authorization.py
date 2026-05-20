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



class AuthorizationConfirmationView(APIView):
    """
    POST /api/register/authorization
    Step 4: Confirm authorization
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        data = request.data
        organization_id = data.get('organization_id')

        try:
            org = Organization.objects.get(id=organization_id, created_by=user)
        except Organization.DoesNotExist:
            return Response({
                "success": False,
                "error": "Organization not found"
            }, status=status.HTTP_404_NOT_FOUND)

        # Validate authorization
        is_authorized = data.get('is_authorized_representative')
        if not is_authorized:
            return Response({
                "success": False,
                "error": "You must confirm you are authorized to represent this organization",
                "field": "is_authorized_representative"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Update organization
        org.is_authorized_representative = True
        org.authorization_timestamp = timezone.now()
        org.organization_role = data.get('organization_role')
        org.status = 'authorization'
        org.save()

        # Log action
        RegistrationAuditLog.objects.create(
            organization=org,
            action='updated',
            description='Authorization confirmed',
            performed_by=user,
            ip_address=self._get_client_ip(request)
        )

        return Response({
            "success": True,
            "message": "Authorization confirmed",
            "data": {
                "organization_id": str(org.id),
                "status": org.status
            },
            "next_step": "Application Submission"
        }, status=status.HTTP_200_OK)

    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

