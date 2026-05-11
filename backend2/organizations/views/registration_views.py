import uuid
import os
import random
import string
from datetime import timedelta
from django.conf import settings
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

from ..models import (
    Organization, OrganizationMember, OrganizationType,
    OTPVerification, RegistrationDocument, RegistrationAuditLog
)
from identity.services.identity_service import IdentityService
from identity.services.registration_service import complete_user_registration

User = get_user_model()

# Registration role constants
ROLE_ISSUER = 'issuer'
ROLE_VERIFIER = 'verifier'
ROLE_CHOICES = [ROLE_ISSUER, ROLE_VERIFIER]

# Verification type constants
VERIFICATION_MANUAL = 'manual'
VERIFICATION_AUTOMATED = 'automated'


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


class AccountCreationView(APIView):
    """
    POST /api/register/account-creation
    Step 1: Create user account
    """
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        try:
            data = request.data
            print(f"\n{'='*60}")
            print(f"RAW REQUEST DATA")
            print(f"Content-Type: {request.content_type}")
            print(f"Data type: {type(data)}")
            print(f"Data: {data}")
            print(f"{'='*60}\n")
            
            registration_role = data.get('registration_role', ROLE_ISSUER).lower()
            
            print(f"\n{'='*60}")
            print(f"Account Creation Request")
            print(f"{'='*60}")
            print(f"Data received: {dict(data)}")
            print(f"Registration role: {registration_role}")
            print(f"{'='*60}\n")
            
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

            print(f"Validation check:")
            print(f"  email: {bool(email)} - '{email}'")
            print(f"  full_name: {bool(full_name)} - '{full_name}'")
            print(f"  phone_number: {bool(phone_number)} - '{phone_number}'")
            print(f"  password: {bool(password)}")
            print(f"  organization_role: {bool(organization_role)} - '{organization_role}'")

            if not all([email, full_name, phone_number, password, organization_role]):
                missing = []
                if not email:
                    missing.append('email')
                if not full_name:
                    missing.append('full_name')
                if not phone_number:
                    missing.append('phone_number')
                if not password:
                    missing.append('password')
                if not organization_role:
                    missing.append('organization_role')
                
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

            # Check email uniqueness
            print(f"Checking if email {email} already exists...")
            if User.objects.filter(email=email).exists():
                existing_user = User.objects.get(email=email)
                print(f"Email already registered to user: {existing_user.id}")
                return Response({
                    "success": False,
                    "error": "Email already registered",
                    "field": "email"
                }, status=status.HTTP_400_BAD_REQUEST)
            print(f"Email {email} is available")

            # Create user
            print(f"Creating user with email: {email}")
            
            # Generate unique username if needed
            base_username = email.split('@')[0]
            username = base_username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
            
            print(f"Using username: {username}")
            print(f"About to call IdentityService().create_base_user()")
            
            try:
                user = IdentityService().create_base_user(
                    email=email,
                    username=username,
                    password=password
                )
                print(f"User created successfully: {user.id}")
            except Exception as create_user_error:
                print(f"ERROR in create_base_user: {type(create_user_error).__name__}: {str(create_user_error)}")
                raise
            
            user.role = registration_role
            user.is_active = True
            user.save()
            print(f"User role set to {registration_role} and activated")

            # Generate JWT token for authenticated requests
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)

            return Response({
                "success": True,
                "message": "Account created successfully",
                "data": {
                    "user_id": str(user.id),
                    "email": email,
                    "phone_number": phone_number,
                    "registration_role": registration_role,
                    "access_token": access_token,
                    "refresh_token": str(refresh)
                },
                "next_step": "Organization Details"
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            print(f"\n{'='*60}")
            print(f"OUTER EXCEPTION HANDLER")
            print(f"{'='*60}")
            print(f"Error type: {type(e).__name__}")
            print(f"Error message: {str(e)}")
            print(f"{'='*60}\n")
            import traceback
            traceback.print_exc()
            
            error_message = str(e)
            error_type = type(e).__name__
            
            # Return more detailed error info
            return Response({
                "success": False,
                "error": error_message,
                "error_type": error_type,
                "detail": f"{error_type}: {error_message}"
            }, status=status.HTTP_400_BAD_REQUEST)



class OrganizationDetailsView(APIView):
    """
    POST /api/register/organization-details
    Step 2: Submit organization details
    """
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        user = request.user
        data = request.data

        print(f"\n{'='*60}")
        print(f"Organization Details Request")
        print(f"{'='*60}")
        print(f"User: {user.email}")
        print(f"Data received: {dict(data)}")
        print(f"{'='*60}\n")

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
            print(f"Missing fields: {missing_fields}")
            print(f"Received data: {data}")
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
                organization_did=f"did:example:{uuid.uuid4().hex[:12]}",
                public_key='KEY_GEN_PENDING',
                private_key_encrypted='KEY_GEN_PENDING',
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
            print(f"\n{'='*60}")
            print(f"ERROR creating organization:")
            print(f"{'='*60}")
            print(f"Exception: {str(e)}")
            print(f"Exception type: {type(e).__name__}")
            import traceback
            print(f"Traceback: {traceback.format_exc()}")
            print(f"{'='*60}\n")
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


class UseCaseDefinitionView(APIView):
    """
    POST /api/register/use-case
    Step 3: Define use case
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

        # Validate use case
        use_case_description = data.get('use_case_description')
        if not use_case_description:
            return Response({
                "success": False,
                "error": "Use case description is required",
                "field": "use_case_description"
            }, status=status.HTTP_400_BAD_REQUEST)

        # Update organization
        org.use_case_description = use_case_description
        org.document_types = data.get('document_types', [])
        org.volume_per_month = data.get('volume_per_month')
        org.status = 'use_case'
        org.save()

        # Log action
        RegistrationAuditLog.objects.create(
            organization=org,
            action='updated',
            description='Use case defined',
            performed_by=user,
            ip_address=self._get_client_ip(request)
        )

        return Response({
            "success": True,
            "message": "Use case saved",
            "data": {
                "organization_id": str(org.id),
                "status": org.status
            },
            "next_step": "Authorization Confirmation"
        }, status=status.HTTP_200_OK)

    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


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


class DocumentUploadView(APIView):
    """
    POST /api/register/upload-document
    Upload registration documents
    """
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        user = request.user
        organization_id = request.data.get('organization_id')
        document_type = request.data.get('document_type')
        file_obj = request.FILES.get('file')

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

        print(f"\n{'='*60}")
        print(f"Application Submission Request")
        print(f"{'='*60}")
        print(f"User: {user.email}")
        print(f"Organization ID: {organization_id}")
        print(f"{'='*60}\n")

        try:
            org = Organization.objects.get(id=organization_id, created_by=user)
        except Organization.DoesNotExist:
            return Response({
                "success": False,
                "error": "Organization not found"
            }, status=status.HTTP_404_NOT_FOUND)

        print(f"Organization found: {org.name}")
        print(f"Use case: {org.use_case_description}")
        print(f"Is authorized: {org.is_authorized_representative}")
        print(f"Has documents: {org.registration_documents.exists()}")

        # Validate all required steps completed
        missing_steps = []
        if not org.use_case_description:
            missing_steps.append("use_case")
        if not org.is_authorized_representative:
            missing_steps.append("authorization")
        if org.registration_role == ROLE_ISSUER and not org.registration_documents.exists():
            missing_steps.append("documents")
        
        if missing_steps:
            print(f"Missing steps: {missing_steps}")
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
            print(f"Admin notification error: {e}")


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
