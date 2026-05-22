"""Public W3C Bitstring Status List endpoints."""

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from credentials.models import StatusList
from credentials.services.status_list_service import StatusListService


@api_view(['GET'])
@permission_classes([AllowAny])
def public_status_list(request, pk):
    """
    GET /api/status-lists/<uuid>/

    Returns a BitstringStatusListCredential for revocation checking (W3C VC status list).
    """
    status_list = get_object_or_404(StatusList, pk=pk)
    return Response(StatusListService.as_status_list_credential(status_list))
