from __future__ import annotations

from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from ..models import Role, User
from ..permissions import IsAdmin
from ..serializers import (
    ProfilePhotoSerializer,
    RoleAssignmentSerializer,
    UserCreateSerializer,
    UserSerializer,
)
from ..services import IdentityService


class UserCreateView(generics.CreateAPIView):
    serializer_class = UserCreateSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user = IdentityService().create_user(creator=request.user, **serializer.validated_data)
        except (PermissionError, ValueError) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = User.objects.all()


class UserDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    queryset = User.objects.all()

    def get_object(self):
        obj = super().get_object()
        if not (self.request.user == obj or self.request.user.user_roles.filter(role__name=Role.ADMIN).exists()):
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("You don't have permission to access this user.")
        return obj


class RoleAssignmentView(generics.CreateAPIView):
    serializer_class = RoleAssignmentSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def create(self, request, *args, **kwargs):
        user_id = self.kwargs.get("pk")
        try:
            target_user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            IdentityService().assign_role(
                admin_user=request.user,
                target_user=target_user,
                role_name=serializer.validated_data["role"],
            )
        except PermissionError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_403_FORBIDDEN)

        return Response(UserSerializer(target_user).data, status=status.HTTP_200_OK)


@extend_schema(request=ProfilePhotoSerializer, responses={200: UserSerializer})
@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def update_profile_photo_view(request, pk):
    if str(request.user.id) != str(pk) and not IdentityService().check_permission(request.user, Role.ADMIN):
        return Response({"error": "You can only update your own profile photo"}, status=status.HTTP_403_FORBIDDEN)

    try:
        user = User.objects.get(id=pk)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = ProfilePhotoSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    updated = IdentityService().update_profile_photo(user=user, profile_photo=serializer.validated_data["profile_photo"])
    return Response(UserSerializer(updated).data, status=status.HTTP_200_OK)
