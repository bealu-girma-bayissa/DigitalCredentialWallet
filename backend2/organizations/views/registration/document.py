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

from .constants import ROLE_ISSUER



class DocumentUploadView(APIView):
    """
    POST /api/register/upload-document
    Upload registration documents (Issuer only)
    """
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        user = request.user
        organization_id = request.data.get('organization_id')
        document_type = request.data.get('document_type')
        file_obj = request.FILES.get('file')

        # Check if user is issuer
        if user.role != ROLE_ISSUER:
            return Response({
                "success": False,
                "error": "Only issuers can upload registration documents",
                "field": "role",
                "current_role": user.role
            }, status=status.HTTP_403_FORBIDDEN)

        if not all([organization_id, document_type, file_obj]):
            return Response({
                "success": False,
                "error": "Missing required fields",
                "required": ["organization_id", "document_type", "file"]
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            org = Organization.objects.get(id=organization_id, created_by=user)
        except Organization.DoesNotExist:
            return Response({
                "success": False,
                "error": "Organization not found"
            }, status=status.HTTP_404_NOT_FOUND)

        # Verify organization is issuer
        if org.registration_role != ROLE_ISSUER:
            return Response({
                "success": False,
                "error": "Document upload only allowed for issuer organizations",
                "organization_role": org.registration_role
            }, status=status.HTTP_403_FORBIDDEN)

        # Validate file type
        ext = os.path.splitext(file_obj.name)[1].lower()
        if ext not in ['.pdf', '.jpg', '.jpeg', '.png']:
            return Response({
                "success": False,
                "error": "Invalid file type. Only PDF, JPG, PNG allowed",
                "field": "file"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate file size (10MB)
        if file_obj.size > 10 * 1024 * 1024:
            return Response({
                "success": False,
                "error": "File size exceeds 10MB limit",
                "field": "file"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Save file
        timestamp = timezone.now().strftime('%Y%m%d_%H%M%S')
        unique_id = uuid.uuid4().hex[:8]
        file_name = f"{document_type}_{timestamp}_{unique_id}{ext}"
        
        upload_path = os.path.join('uploads', 'registration_documents', file_name)
        full_path = os.path.join(settings.MEDIA_ROOT, upload_path)
        
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        with open(full_path, 'wb+') as destination:
            for chunk in file_obj.chunks():
                destination.write(chunk)

        document_url = request.build_absolute_uri(settings.MEDIA_URL + upload_path)

        # Create document record
        doc = RegistrationDocument.objects.create(
            organization=org,
            document_type=document_type,
            file_url=document_url,
            file_name=file_obj.name,
            file_size=file_obj.size,
            uploaded_by=user
        )

        return Response({
            "success": True,
            "message": "Document uploaded successfully",
            "data": {
                "document_id": str(doc.id),
                "document_type": document_type,
                "file_name": file_obj.name,
                "file_size": file_obj.size,
                "document_url": document_url
            }
        }, status=status.HTTP_201_CREATED)

