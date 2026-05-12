from rest_framework.views import APIView
from rest_framework.response import Response
from ..serializers.admin_org_serializers import (
    OrganizationAdminSerializer, 
    OrganizationDetailAdminSerializer, 
    OrganizationMemberSerializer
)
from ..services.admin_org_service import (
    get_pending_applications, 
    get_organization_details, 
    approve_organization, 
    reject_organization, 
    add_member, 
    remove_member, 
    change_member_role
)
from ..permissions.org_permissions import IsAdminUser

class AdminOrgPendingView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        from ..models import Organization
        # Get ALL organizations, ordered by most actionable first
        orgs = Organization.objects.select_related(
            'organization_type', 'created_by'
        ).order_by('-created_at')
        return Response(OrganizationAdminSerializer(orgs, many=True).data)

class AdminOrgDetailView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request, pk):
        org = get_organization_details(request.user, pk)
        return Response(OrganizationDetailAdminSerializer(org).data)

class AdminOrgApproveView(APIView):
    permission_classes = [IsAdminUser]
    def post(self, request, pk):
        trust_level = request.data.get('trust_level', 'low')
        org = approve_organization(request.user, pk, trust_level)
        return Response(OrganizationAdminSerializer(org).data)

class AdminOrgRejectView(APIView):
    permission_classes = [IsAdminUser]
    def post(self, request, pk):
        reason = request.data.get('reason', 'Rejected')
        org = reject_organization(request.user, pk, reason)
        return Response(OrganizationAdminSerializer(org).data)

class AdminOrgMemberView(APIView):
    permission_classes = [IsAdminUser]
    def post(self, request, pk):
        user_email = request.data.get('user_email')
        role = request.data.get('role', 'issuer_staff')
        member = add_member(request.user, pk, user_email, role)
        return Response(OrganizationMemberSerializer(member).data)

    def delete(self, request, pk, user_id):
        remove_member(request.user, pk, user_id)
        return Response({"status": "Member removed"})

    def patch(self, request, pk, user_id):
        role = request.data.get('role')
        member = change_member_role(request.user, pk, user_id, role)
        return Response(OrganizationMemberSerializer(member).data)


class AdminVerifierOrgListView(APIView):
    """List all approved verifier organizations"""
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        from ..models import Organization
        
        # Get all verifier organizations with approved status
        # Filter by registration_role='verifier' and status='approved'
        verifier_orgs = Organization.objects.filter(
            registration_role='verifier',
            status='approved'
        ).order_by('-created_at')
        
        return Response(OrganizationAdminSerializer(verifier_orgs, many=True).data)


class AdminIssuerOrgListView(APIView):
    """List all approved issuer organizations"""
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        from ..models import Organization
        
        # Get all issuer organizations with approved status
        # Filter by registration_role='issuer' and status='approved'
        issuer_orgs = Organization.objects.filter(
            registration_role='issuer',
            status='approved'
        ).order_by('-created_at')
        
        return Response(OrganizationAdminSerializer(issuer_orgs, many=True).data)
