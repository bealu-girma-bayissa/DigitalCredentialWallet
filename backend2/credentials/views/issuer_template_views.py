"""
Issuer Template Management Views

Endpoints for creating, managing, and previewing credential templates.
"""

from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from identity.permissions import IsIssuer
from organizations.models import Organization, OrganizationMember
from credentials.models import CredentialSchema, CredentialType
from credentials.serializers import (
    CredentialSchemaSerializer, CredentialTypeSerializer
)
from credentials.services.issuer_service import (
    IssuerTemplateService, IssuerCredentialService,
    IssuerBulkService
)


class IssuerTemplateListCreateView(generics.ListCreateAPIView):
    """List and create credential templates for issuer"""
    permission_classes = [IsAuthenticated, IsIssuer]
    serializer_class = CredentialSchemaSerializer
    pagination_class = PageNumberPagination

    def get_issuer_organization(self, request):
        """Get the issuer organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['issuer_staff', 'manager']
        ).first()

        if not membership:
            return None

        return membership.organization

    def get_queryset(self):
        """Get templates for issuer's organization"""
        org = self.get_issuer_organization(self.request)
        if not org:
            return CredentialSchema.objects.none()

        return CredentialSchema.objects.filter(
            credential_type__issuing_organization=org,
            is_active=True
        ).order_by('-created_at')

    def create(self, request, *args, **kwargs):
        """Create a new template"""
        org = self.get_issuer_organization(request)
        if not org:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            credential_type_id = request.data.get('credential_type_id')
            schema_json = request.data.get('schema_json')
            credential_option_id = request.data.get('credential_option_id')

            if not credential_type_id or not schema_json:
                return Response(
                    {'error': 'credential_type_id and schema_json required'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Retrieve, validate, and auto-increment unique schema version
            version = request.data.get('version')
            if version:
                try:
                    version = int(version)
                except (TypeError, ValueError):
                    version = None

            existing_schemas = CredentialSchema.objects.filter(credential_type_id=credential_type_id)
            if existing_schemas.exists():
                highest_version = max(s.version for s in existing_schemas)
                if not version or version <= highest_version:
                    version = highest_version + 1
            else:
                if not version:
                    version = 1

            template = IssuerTemplateService.create_template(
                organization=org,
                credential_type_id=credential_type_id,
                schema_json=schema_json,
                credential_option_id=credential_option_id,
                version=version
            )

            return Response(
                CredentialSchemaSerializer(template).data,
                status=status.HTTP_201_CREATED
            )

        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class IssuerTemplateDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get, update, or deactivate a template"""
    permission_classes = [IsAuthenticated, IsIssuer]
    serializer_class = CredentialSchemaSerializer
    queryset = CredentialSchema.objects.all()

    def destroy(self, request, *args, **kwargs):
        """Deactivate template instead of delete"""
        try:
            template = self.get_object()
            IssuerTemplateService.deactivate_template(str(template.id))
            return Response(
                {'message': 'Template deactivated'},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class IssuerTemplatePreviewView(generics.GenericAPIView):
    """Preview a template with sample data"""
    permission_classes = [IsAuthenticated, IsIssuer]

    def post(self, request, pk):
        """Preview template with sample data"""
        try:
            sample_data = request.data.get('sample_data', {})
            preview = IssuerTemplateService.get_template_preview(str(pk), sample_data)
            return Response(preview, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class IssuerCredentialListView(generics.ListAPIView):
    """List all credentials issued by issuer"""
    permission_classes = [IsAuthenticated, IsIssuer]
    serializer_class = CredentialSchemaSerializer
    pagination_class = PageNumberPagination

    def get_issuer_organization(self, request):
        """Get the issuer organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['issuer_staff', 'manager']
        ).first()

        if not membership:
            return None

        return membership.organization

    def get_queryset(self):
        """Get credentials for issuer's organization"""
        org = self.get_issuer_organization(self.request)
        if not org:
            return CredentialSchema.objects.none()

        filters = {}
        status_filter = self.request.query_params.get('status')
        if status_filter:
            filters['status'] = status_filter

        template_id = self.request.query_params.get('template_id')
        if template_id:
            filters['template_id'] = template_id

        date_from = self.request.query_params.get('date_from')
        if date_from:
            filters['date_from'] = date_from

        date_to = self.request.query_params.get('date_to')
        if date_to:
            filters['date_to'] = date_to

        return IssuerCredentialService.get_issuer_credentials(org, filters)


class IssuerCredentialStatsView(generics.GenericAPIView):
    """Get issuer credential statistics"""
    permission_classes = [IsAuthenticated, IsIssuer]

    def get_issuer_organization(self, request):
        """Get the issuer organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['issuer_staff', 'manager']
        ).first()

        if not membership:
            return None

        return membership.organization

    def get(self, request):
        """Get issuer stats"""
        org = self.get_issuer_organization(request)
        if not org:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            stats = IssuerCredentialService.get_issuer_stats(org)
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class IssuerBulkUploadView(generics.GenericAPIView):
    """Upload CSV for bulk credential issuance"""
    permission_classes = [IsAuthenticated, IsIssuer]

    def get_issuer_organization(self, request):
        """Get the issuer organization for the current user."""
        membership = OrganizationMember.objects.filter(
            user=request.user,
            role_in_org__in=['issuer_staff', 'manager']
        ).first()

        if not membership:
            return None

        return membership.organization

    def post(self, request):
        """Process bulk CSV upload"""
        org = self.get_issuer_organization(request)
        if not org:
            return Response(
                {'error': 'User is not associated with any issuer organization'},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            csv_file = request.FILES.get('csv_file')
            template_id = request.data.get('template_id')

            if not csv_file or not template_id:
                return Response(
                    {'error': 'csv_file and template_id required'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Validate CSV format first
            csv_file.seek(0)
            validation = IssuerBulkService.validate_csv_format(csv_file, template_id)

            if not validation['valid']:
                return Response(
                    {'error': 'Invalid CSV format', 'details': validation},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Process bulk upload
            csv_file.seek(0)
            results = IssuerBulkService.process_bulk_csv(org, template_id, csv_file)

            return Response(results, status=status.HTTP_200_OK)

        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class IssuerBulkValidateView(generics.GenericAPIView):
    """Validate CSV format before upload"""
    permission_classes = [IsAuthenticated, IsIssuer]

    def post(self, request):
        """Validate CSV format"""
        try:
            csv_file = request.FILES.get('csv_file')
            template_id = request.data.get('template_id')

            if not csv_file or not template_id:
                return Response(
                    {'error': 'csv_file and template_id required'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            validation = IssuerBulkService.validate_csv_format(csv_file, template_id)
            return Response(validation, status=status.HTTP_200_OK)

        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )