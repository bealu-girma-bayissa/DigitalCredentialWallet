from __future__ import annotations

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from identity.permissions import IsAdmin
from ..models import OrganizationType
from ..serializers import OrganizationTypeCreateSerializer, OrganizationTypeSerializer
from ..services import OrganizationService


class OrganizationTypeListCreateView(generics.ListCreateAPIView):
    """List and create organization types."""
    serializer_class = OrganizationTypeSerializer

    def get_queryset(self):
        queryset = OrganizationType.objects.all()
        is_active = self.request.query_params.get("is_active")
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == "true")
        return queryset

    def get_permissions(self):
        if self.request.method in ["GET", "HEAD", "OPTIONS"]:
            return [IsAuthenticated()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        serializer = OrganizationTypeCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        org_type = OrganizationService().create_organization_type(admin_user=request.user, **serializer.validated_data)
        return Response(OrganizationTypeSerializer(org_type).data, status=status.HTTP_201_CREATED)


class OrganizationTypeDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or soft-delete an organization type."""
    serializer_class = OrganizationTypeSerializer
    queryset = OrganizationType.objects.all()

    def get_permissions(self):
        if self.request.method in ["GET", "HEAD", "OPTIONS"]:
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdmin()]

    def update(self, request, *args, **kwargs):
        org_type = self.get_object()
        serializer = OrganizationTypeCreateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated = OrganizationService().update_organization_type(org_type=org_type, **serializer.validated_data)
        return Response(OrganizationTypeSerializer(updated).data)

    def destroy(self, request, *args, **kwargs):
        try:
            OrganizationService().deactivate_organization_type(self.get_object())
            return Response({"message": "Organization type deactivated successfully"})
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
