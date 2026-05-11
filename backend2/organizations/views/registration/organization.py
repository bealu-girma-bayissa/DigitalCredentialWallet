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



class OrganizationDetailsView(APIView):
    """
    POST /api/register/organization-details
    Step 2: Submit organization details
    """
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        # Lock user to prevent concurrent org creation for the same user
        user = User.objects.select_for_update().get(id=request.user.id)
        data = request.data

        logger.info(f"Organization Details Request for user: {user.email}")

        # Check if user already has an organization in progress
        existing_org = Organization.objects.filter(created_by=user).first()
        if existing_org:
            return Response({
                "success": False,
                "error": "You already have a registration in progress",
                "data": {
                    "organization_id": str(existing_org.id),
                    "organization_name": existing_org.name
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate required fields
        required_fields = [
            'organization_name', 'organization_type', 'official_email',
            'official_phone', 'country', 'city', 'address'
        ]
        
        missing_fields = [f for f in required_fields if not data.get(f)]
        if missing_fields:
            logger.warning(f"Missing fields: {missing_fields}")
            return Response({
                "success": False,
                "error": "Missing required fields",
                "required": required_fields,
                "missing": missing_fields
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check organization name uniqueness
        if Organization.objects.filter(name=data.get('organization_name')).exists():
            return Response({
                "success": False,
                "error": "Organization name already exists",
                "field": "organization_name"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get organization type by ID or name
        org_type_value = data.get('organization_type')
        if not org_type_value:
            return Response({
                "success": False,
                "error": "organization_type is required",
                "field": "organization_type"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        org_type = None
        
        # Try to get by ID first
        try:
            org_type = OrganizationType.objects.get(id=org_type_value)
        except (OrganizationType.DoesNotExist, ValueError):
            # Try to get by name
            org_type = OrganizationType.objects.filter(name__iexact=org_type_value).first()
        
        if not org_type:
            return Response({
                "success": False,
                "error": f"Organization type '{org_type_value}' not found",
                "field": "organization_type"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Create organization
        try:
            pub_key, priv_key = generate_key_pair()
            org_did = generate_did(org_id=str(uuid.uuid4()))
            
            org = Organization.objects.create(
                name=data.get('organization_name'),
                organization_type=org_type,
                official_email=data.get('official_email'),
                official_phone=data.get('official_phone'),
                country=data.get('country'),
                city=data.get('city'),
                address=data.get('address'),
                website_url=data.get('website_url'),
                registration_number=data.get('registration_number'),
                registration_role=user.role,
                organization_did=org_did,
                public_key=pub_key,
                private_key_encrypted=priv_key,
                status='draft',  # Mark as draft until final submission
                is_active=False,
                created_by=user
            )

            # Create organization member
            member_role = (
                OrganizationMember.RoleInOrg.ISSUER_STAFF
                if user.role == ROLE_ISSUER
                else OrganizationMember.RoleInOrg.VERIFIER_STAFF
            )

            OrganizationMember.objects.create(
                user=user,
                organization=org,
                role_in_org=member_role,
                can_act=False,
                is_active=True
            )

            # Log action
            RegistrationAuditLog.objects.create(
                organization=org,
                action='created',
                description='Organization profile created',
                performed_by=user,
                ip_address=self._get_client_ip(request)
            )

        except Exception as e:
            logger.error(f"ERROR creating organization: {str(e)}", exc_info=True)
            return Response({
                "success": False,
                "error": str(e),
                "error_type": type(e).__name__
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "success": True,
            "message": "Organization details saved",
            "data": {
                "organization_id": str(org.id),
                "organization_name": org.name,
                "status": org.status
            },
            "next_step": "Use Case Definition"
        }, status=status.HTTP_201_CREATED)

    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class OrganizationTypesPublicView(APIView):
    """
    GET /api/organizations/register/types/
    Public endpoint to get available organization types for registration
    """
    permission_classes = [AllowAny]

    def get(self, request):
        """Get all available organization types"""
        try:
            org_types = OrganizationType.objects.filter(is_active=True).values('id', 'name', 'description')
            return Response({
                "success": True,
                "data": list(org_types)
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "success": False,
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
