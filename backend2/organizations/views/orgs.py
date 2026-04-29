from __future__ import annotations

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from identity.permissions import IsAdmin

from ..models import Organization
from ..serializers import OrganizationCreateSerializer, OrganizationSerializer
from ..services import OrganizationService


class OrganizationListCreateView(generics.ListCreateAPIView):
    """List and create organizations."""
    serializer_class = OrganizationSerializer

    def get_queryset(self):
        queryset = Organization.objects.all()
        
        # Filter by issuer's own organization
        if self.request.user.role == 'issuer':
            from ..models import OrganizationMember
            # Only show organizations where the user is a member
            member_org_ids = OrganizationMember.objects.filter(
                user=self.request.user,
                is_active=True
            ).values_list('organization_id', flat=True)
            queryset = queryset.filter(id__in=member_org_ids)
        
        type_id, active = self.request.query_params.get("organization_type_id"), self.request.query_params.get("is_active")
        if type_id:
            queryset = queryset.filter(organization_type_id=type_id)
        if active is not None:
            queryset = queryset.filter(is_active=active.lower() == "true")
        return queryset

    def get_permissions(self):
        if self.request.method in ["GET", "HEAD", "OPTIONS"]:
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdmin()]

    def create(self, request, *args, **kwargs):
        serializer = OrganizationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        organization = OrganizationService().create_organization(admin_user=request.user, **serializer.validated_data)
        return Response(OrganizationSerializer(organization).data, status=status.HTTP_201_CREATED)


class OrganizationDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or soft-delete an organization."""
    serializer_class = OrganizationSerializer
    queryset = Organization.objects.all()

    def get_permissions(self):
        if self.request.method in ["GET", "HEAD", "OPTIONS"]:
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdmin()]

    def destroy(self, request, *args, **kwargs):
        OrganizationService().deactivate_organization(self.get_object())
        return Response({"message": "Organization deactivated successfully"})
