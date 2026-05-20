from __future__ import annotations

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from identity.models import User
from identity.permissions import IsAdmin

from ..models import Organization, OrganizationMember
from ..serializers import OrganizationMemberCreateSerializer, OrganizationMemberSerializer
from ..services import OrganizationService


class OrganizationMemberListCreateView(generics.ListCreateAPIView):
    """List and add members to an organization."""
    serializer_class = OrganizationMemberSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        return OrganizationMember.objects.filter(organization_id=self.kwargs.get("pk"), is_active=True).select_related("user", "organization")

    def create(self, request, *args, **kwargs):
        org_id = self.kwargs.get("pk")
        try:
            organization = Organization.objects.get(id=org_id)
        except Organization.DoesNotExist:
            return Response({"error": "Organization not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = OrganizationMemberCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            user = User.objects.get(id=serializer.validated_data["user_id"])
            member = OrganizationService().add_member(organization=organization, user=user, role_in_org=serializer.validated_data["role_in_org"])
            return Response(OrganizationMemberSerializer(member).data, status=status.HTTP_201_CREATED)
        except (User.DoesNotExist, ValueError) as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST if isinstance(e, ValueError) else status.HTTP_404_NOT_FOUND)


class OrganizationMemberRemoveView(generics.DestroyAPIView):
    """Soft remove a member from an organization."""
    serializer_class = OrganizationMemberSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def delete(self, request, pk, user_id):
        try:
            member = OrganizationMember.objects.get(organization_id=pk, user_id=user_id, is_active=True)
            OrganizationService().remove_member(member)
            return Response({"message": "Member removed successfully"})
        except OrganizationMember.DoesNotExist:
            return Response({"error": "Member not found"}, status=status.HTTP_404_NOT_FOUND)
