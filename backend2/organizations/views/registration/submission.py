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

from .constants import ROLE_ISSUER, ROLE_VERIFIER



class ApplicationSubmissionView(APIView):
    """
    POST /api/register/submit-application
    Step 5: Submit application
    """
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        user = request.user
        data = request.data
        organization_id = data.get('organization_id')

        logger.info(f"Application Submission Request | User: {user.email} | Org ID: {organization_id}")

        try:
            org = Organization.objects.get(id=organization_id, created_by=user)
        except Organization.DoesNotExist:
            return Response({
                "success": False,
                "error": "Organization not found"
            }, status=status.HTTP_404_NOT_FOUND)

        logger.debug(f"Organization found: {org.name} | Use case: {org.use_case_description} | Authorized: {org.is_authorized_representative} | Documents: {org.registration_documents.exists()}")

        # Validate all required steps completed
        missing_steps = []
        if not org.use_case_description:
            missing_steps.append("use_case")
        if not org.is_authorized_representative:
            missing_steps.append("authorization")
        if org.registration_role == ROLE_ISSUER and not org.registration_documents.exists():
            missing_steps.append("documents")
        
        if missing_steps:
            logger.warning(f"Missing steps for org {org.id}: {missing_steps}")
            return Response({
                "success": False,
                "error": "Please complete all required steps before submission",
                "missing_steps": missing_steps
            }, status=status.HTTP_400_BAD_REQUEST)

        # Update organization - mark as submitted and activate
        org.status = 'submitted'
        org.is_active = True  # Activate organization only after all steps completed
        org.application_submitted_at = timezone.now()
        org.save()

        # Activate user account as well
        user.is_active = True
        user.save()

        # Log action
        RegistrationAuditLog.objects.create(
            organization=org,
            action='submitted',
            description='Application submitted for review - organization activated',
            performed_by=user,
            ip_address=self._get_client_ip(request)
        )

        # Send notification email to admin
        self._notify_admin(org)

        return Response({
            "success": True,
            "message": "Application submitted successfully! Your organization is now active.",
            "data": {
                "organization_id": str(org.id),
                "status": org.status,
                "is_active": org.is_active,
                "submitted_at": org.application_submitted_at.isoformat()
            },
            "next_step": "Waiting for Admin Review - You can now use sandbox features"
        }, status=status.HTTP_200_OK)

    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

    def _notify_admin(self, org):
        try:
            admin_email = settings.ADMIN_EMAIL if hasattr(settings, 'ADMIN_EMAIL') else 'admin@example.com'
            send_mail(
                subject=f'New {org.registration_role.capitalize()} Registration: {org.name}',
                message=f'New {org.registration_role} registration submitted by {org.created_by.email}',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[admin_email],
                fail_silently=True,
            )
        except Exception as e:
            logger.error(f"Admin notification error: {e}")


class RegistrationStatusView(APIView):
    """
    GET /api/register/status/{organization_id}
    Check registration status
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, organization_id):
        user = request.user
        
        try:
            org = Organization.objects.get(id=organization_id, created_by=user)
        except Organization.DoesNotExist:
            return Response({
                "success": False,
                "error": "Organization not found"
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            "success": True,
            "data": {
                "organization_id": str(org.id),
                "organization_name": org.name,
                "registration_role": org.registration_role,
                "status": org.status,
                "created_at": org.created_at.isoformat(),
                "submitted_at": org.application_submitted_at.isoformat() if org.application_submitted_at else None,
                "verified_at": org.verification_timestamp.isoformat() if org.verification_timestamp else None,
                "approved_at": org.application_reviewed_at.isoformat() if org.application_reviewed_at else None,
                "rejection_reason": org.rejection_reason,
                "api_enabled": org.sandbox_enabled or org.production_enabled,
                "sandbox_enabled": org.sandbox_enabled,
                "production_enabled": org.production_enabled,
            }
        }, status=status.HTTP_200_OK)

