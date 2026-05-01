from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .services.nid_service import NIDService
from .serializers import FakeUserSerializer, OTPSendResponseSerializer


@api_view(["GET"])
def check_fin(request):
    fin = request.query_params.get("fin")
    if not fin:
        return Response({"error": "fin is required"}, status=status.HTTP_400_BAD_REQUEST)

    result = NIDService.check_fin(fin)
    if not result:
        return Response({"status": "not_found", "message": "FIN not found"}, status=status.HTTP_404_NOT_FOUND)

    return Response(result)


@api_view(["GET"])
def verify_otp(request):
    fin = request.query_params.get("fin")
    otp_entered = request.query_params.get("otp")

    if not fin or not otp_entered:
        return Response({"error": "fin and otp are required"}, status=status.HTTP_400_BAD_REQUEST)

    verified, message = NIDService.verify_otp(fin, otp_entered)
    if verified:
        return Response({"verified": True})

    return Response({"verified": False, "message": message}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def get_profile(request):
    fin = request.query_params.get("fin")
    if not fin:
        return Response({"error": "fin is required"}, status=status.HTTP_400_BAD_REQUEST)

    user = NIDService.get_profile(fin)
    if not user:
        return Response({"status": "not_found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = FakeUserSerializer(user)
    return Response(serializer.data)
