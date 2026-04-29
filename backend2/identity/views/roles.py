from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from ..models import User


class RoleListView(generics.GenericAPIView):
    """
    GET /api/roles/
    
    Returns the list of available roles in the system.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        roles = [
            {"value": role[0], "label": role[1]} 
            for role in User.ROLE_CHOICES
        ]
        return Response(roles)
