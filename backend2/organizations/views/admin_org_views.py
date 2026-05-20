from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from ..serializers.admin_org_serializers import (
    OrganizationAdminSerializer,
    OrganizationDetailAdminSerializer,
    OrganizationMemberSerializer,
)
from ..services.admin_org_service import (
    get_pending_applications,
    get_organizations_by_status,
    get_organization_details,
    approve_organization,
    reject_organization,
    suspend_organization,
    reactivate_organization,
    add_member,
    remove_member,
    change_member_role,
)
from ..permissions.org_permissions import IsAdminUser
from ..models import Organization, OrganizationMember
from dids.models import DID
from dids.serializers import DIDSerializer
from trust_registry.models import IssuerAccreditation
from trust_registry.serializers import IssuerAccreditationSerializer


def _serialize_list(orgs):
    return OrganizationAdminSerializer(orgs, many=True).data


class AdminOrgPendingView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        orgs = get_pending_applications()
        return Response(_serialize_list(orgs))


class AdminOrgDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        org = get_organization_details(request.user, pk)
        return Response(OrganizationDetailAdminSerializer(org).data)


class AdminOrgApproveView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        trust_level = request.data.get('trust_level', 'medium')
        notes = request.data.get('notes', '')
        org = approve_organization(request.user, pk, trust_level, notes)
        return Response(OrganizationAdminSerializer(org).data)


class AdminOrgRejectView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        reason = request.data.get('reason', 'Rejected')
        org = reject_organization(request.user, pk, reason)
        return Response(OrganizationAdminSerializer(org).data)


class AdminOrgSuspendView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        reason = request.data.get('reason', '')
        org = suspend_organization(request.user, pk, reason)
        return Response(OrganizationAdminSerializer(org).data)


class AdminOrgMemberView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        """List all members of an organization."""
        org = get_object_or_404(Organization, id=pk)
        members = OrganizationMember.objects.filter(
            organization=org
        ).select_related('user').order_by('joined_at')
        serializer = OrganizationMemberSerializer(members, many=True)
        return Response(serializer.data)

    def post(self, request, pk):
        user_email = request.data.get('user_email')
        role = request.data.get('role', 'issuer_staff')
        member = add_member(request.user, pk, user_email, role)
        return Response(OrganizationMemberSerializer(member).data)

    def delete(self, request, pk, member_id):
        """Remove a member by OrganizationMember.id (integer AutoField)."""
        member = get_object_or_404(OrganizationMember, id=member_id, organization_id=pk)
        remove_member(request.user, pk, member.user_id)
        return Response({'status': 'Member removed'})

    def patch(self, request, pk, member_id):
        """Update a member's role by OrganizationMember.id (integer AutoField)."""
        role = request.data.get('role')
        member = get_object_or_404(OrganizationMember, id=member_id, organization_id=pk)
        updated_member = change_member_role(request.user, pk, member.user_id, role)
        return Response(OrganizationMemberSerializer(updated_member).data)


class AdminOrgApprovedListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(_serialize_list(get_organizations_by_status('approved')))


class AdminOrgRejectedListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(_serialize_list(get_organizations_by_status('rejected')))


class AdminOrgSuspendedListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(_serialize_list(get_organizations_by_status('suspended')))


class AdminOrgAllListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(_serialize_list(get_organizations_by_status('all')))


class AdminOrgReactivateView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        org = reactivate_organization(request.user, pk)
        return Response(OrganizationAdminSerializer(org).data)


class AdminVerifierOrgListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        verifier_orgs = Organization.objects.filter(
            registration_role='verifier',
            status='approved',
        ).select_related('organization_type', 'created_by').order_by('-created_at')
        return Response(_serialize_list(verifier_orgs))


class AdminIssuerOrgListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        issuer_orgs = Organization.objects.filter(
            registration_role='issuer',
            status='approved',
        ).select_related('organization_type', 'created_by').order_by('-created_at')
        return Response(_serialize_list(issuer_orgs))


class AdminOrgDIDListView(APIView):
    """List DIDs associated with an organization (system-generated, read-only)."""
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        org = get_object_or_404(Organization, id=pk)
        dids = DID.objects.filter(owner_organization=org).order_by('-created_at')
        serializer = DIDSerializer(dids, many=True)
        return Response(serializer.data)


class AdminOrgTrustRegistryView(APIView):
    """List trust registry entries for an organization."""
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        org = get_object_or_404(Organization, id=pk)
        accreditations = IssuerAccreditation.objects.filter(organization=org).order_by('-created_at')
        serializer = IssuerAccreditationSerializer(accreditations, many=True)
        return Response(serializer.data)
