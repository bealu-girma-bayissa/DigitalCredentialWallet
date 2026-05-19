"""
Template-based Credential Issuance Views

API views for issuing credentials using templates.
Each endpoint is a standalone View to avoid ViewSet/action conflicts.
"""

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.utils import timezone

from credentials.models import Credential, CredentialTemplate
from credentials.serializers import CredentialSerializer
from credentials.services.issuer_service import TemplateIssuanceService
from credentials.permissions import IsIssuerOrOrgStaff
from organizations.models import OrganizationMember


def _get_issuer_organization(request):
    """Get the issuer organization for the current user."""
    membership = OrganizationMember.objects.filter(
        user=request.user,
        role_in_org__in=['issuer_staff', 'manager']
    ).first()
    return membership.organization if membership else None


def _get_template(template_id, organization):
    """Retrieve template, falling back to schema if not found in template table."""
    try:
        template = CredentialTemplate.objects.get(id=template_id, organization=organization)
        # Keep fields in sync with CredentialSchema claims if schema exists
        from credentials.models import CredentialSchema, TemplateField
        schema = CredentialSchema.objects.filter(id=template_id).first()
        if schema:
            active_field_names = []
            for claim in schema.claims.all():
                field_type = claim.type if claim.type in ['text', 'number', 'date', 'dropdown'] else 'text'
                TemplateField.objects.update_or_create(
                    template=template,
                    field_name=claim.field_name,
                    defaults={
                        'label': claim.label or claim.field_name,
                        'field_type': field_type,
                        'is_required': claim.is_required,
                    }
                )
                active_field_names.append(claim.field_name)
            TemplateField.objects.filter(template=template).exclude(field_name__in=active_field_names).delete()
        return template
    except CredentialTemplate.DoesNotExist:
        from credentials.models import CredentialSchema, TemplateField
        schema = get_object_or_404(
            CredentialSchema,
            id=template_id,
            credential_type__issuing_organization=organization
        )
        
        # Dynamically create branded CredentialTemplate so that template issuance service can proceed normally
        template, created = CredentialTemplate.objects.get_or_create(
            id=schema.id,
            defaults={
                'organization': organization,
                'name': f"{schema.credential_type.name} Template",
                'description': schema.credential_type.description or "Automatically created from schema",
                'title': f"{schema.credential_type.name}",
                'body_text': "This is to certify that {{name}} has been awarded this credential.",
                'template_type': 'custom',
                'orientation': 'portrait',
                'is_active': schema.is_active,
            }
        )
        
        # Populate template fields matching claims
        active_field_names = []
        for claim in schema.claims.all():
            field_type = claim.type if claim.type in ['text', 'number', 'date', 'dropdown'] else 'text'
            TemplateField.objects.update_or_create(
                template=template,
                field_name=claim.field_name,
                defaults={
                    'label': claim.label or claim.field_name,
                    'field_type': field_type,
                    'is_required': claim.is_required,
                }
            )
            active_field_names.append(claim.field_name)
        TemplateField.objects.filter(template=template).exclude(field_name__in=active_field_names).delete()
            
        return template


class IssueSingleCredentialView(APIView):
    """POST /issuer/templates/{template_id}/issue/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def post(self, request, template_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        template = _get_template(template_id, organization)

        holder_email = request.data.get('holder_email')
        field_values = request.data.get('field_values', {})
        expiry_days = request.data.get('expiry_days')

        if not holder_email:
            return Response({'error': 'holder_email is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            service = TemplateIssuanceService()
            credential = service.issue_credential_from_template(
                template=template,
                holder_email=holder_email,
                field_values=field_values,
                issuer_user=request.user,
                expiry_days=expiry_days,
            )
            serializer = CredentialSerializer(credential)
            payload = dict(serializer.data)
            payload['credential_id'] = str(credential.id)
            return Response(payload, status=status.HTTP_201_CREATED)
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class BulkValidateView(APIView):
    """POST /issuer/templates/{template_id}/bulk-validate/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def post(self, request, template_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        template = _get_template(template_id, organization)

        csv_file = request.FILES.get('csv_file')
        if not csv_file:
            return Response({'error': 'csv_file is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            csv_content = csv_file.read().decode('utf-8')
            import csv
            import io
            csv_reader = csv.DictReader(io.StringIO(csv_content))

            if not csv_reader.fieldnames:
                return Response({'error': 'CSV file is empty'}, status=status.HTTP_400_BAD_REQUEST)
            if csv_reader.fieldnames[0] != 'holder_email':
                return Response({'error': 'First column must be "holder_email"'}, status=status.HTTP_400_BAD_REQUEST)

            template_field_names = set(template.fields.values_list('field_name', flat=True))
            csv_field_names = set(csv_reader.fieldnames[1:])
            missing_fields = template_field_names - csv_field_names

            if missing_fields:
                return Response({'error': f'CSV missing required fields: {", ".join(missing_fields)}', 'missing_fields': list(missing_fields)}, status=status.HTTP_400_BAD_REQUEST)

            row_count = sum(1 for _ in csv_reader)
            return Response({'valid': True, 'row_count': row_count, 'template_fields': list(template_field_names), 'csv_fields': list(csv_field_names)}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': f'CSV validation error: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)


class BulkIssueView(APIView):
    """POST /issuer/templates/{template_id}/bulk-issue/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def post(self, request, template_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        template = _get_template(template_id, organization)

        csv_file = request.FILES.get('csv_file')
        if not csv_file:
            return Response({'error': 'csv_file is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            csv_content = csv_file.read().decode('utf-8')
            expiry_days = request.data.get('expiry_days')

            service = TemplateIssuanceService()
            results = service.bulk_issue_credentials(template=template, csv_file_content=csv_content, issuer_user=request.user, expiry_days=expiry_days)
            return Response(results, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ListIssuedCredentialsView(APIView):
    """GET /issuer/issuance/credentials/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def get(self, request):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        template_id = request.query_params.get('template_id')
        cred_status = request.query_params.get('status')
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        try:
            service = TemplateIssuanceService()
            credentials = service.get_issued_credentials(organization=organization, template_id=template_id, status=cred_status, start_date=start_date, end_date=end_date)
            serializer = CredentialSerializer(credentials, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class GetIssuedCredentialView(APIView):
    """GET /issuer/issuance/credentials/{credential_id}/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def get(self, request, credential_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        credential = get_object_or_404(Credential, id=credential_id, organization=organization)
        serializer = CredentialSerializer(credential)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RevokeIssuedCredentialView(APIView):
    """POST /issuer/issuance/credentials/{credential_id}/revoke/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def post(self, request, credential_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        credential = get_object_or_404(Credential, id=credential_id, organization=organization)
        reason = request.data.get('reason', '')

        try:
            service = TemplateIssuanceService()
            credential = service.revoke_credential(credential=credential, revoked_by=request.user, reason=reason)
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ExpireIssuedCredentialView(APIView):
    """POST /issuer/issuance/credentials/{credential_id}/expire/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def post(self, request, credential_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        credential = get_object_or_404(Credential, id=credential_id, organization=organization)
        reason = request.data.get('reason', '')

        try:
            service = TemplateIssuanceService()
            credential = service.expire_credential(credential=credential, expired_by=request.user, reason=reason)
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class SetCredentialExpiryView(APIView):
    """POST /issuer/issuance/credentials/{credential_id}/set-expiry/"""
    permission_classes = [IsAuthenticated, IsIssuerOrOrgStaff]

    def post(self, request, credential_id=None):
        organization = _get_issuer_organization(request)
        if not organization:
            return Response({'error': 'User is not associated with any issuer organization'}, status=status.HTTP_403_FORBIDDEN)

        credential = get_object_or_404(Credential, id=credential_id, organization=organization)
        expiry_days = request.data.get('expiry_days')
        if not expiry_days:
            return Response({'error': 'expiry_days is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            service = TemplateIssuanceService()
            credential = service.set_credential_expiry(credential=credential, expiry_days=int(expiry_days))
            serializer = CredentialSerializer(credential)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)