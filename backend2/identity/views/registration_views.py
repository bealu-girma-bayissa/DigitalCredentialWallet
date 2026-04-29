from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from ..serializers.registration_serializers import RegistrationStatusSerializer
from ..services.registration_service import get_user_registration_status

class RegistrationStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        status = get_user_registration_status(request.user.id)
        return Response(status)

class RegistrationResetView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        user.pending_organization_id = None
        user.registration_step = 'step1'
        user.save()
        return Response({"status": "Reset successful"})
