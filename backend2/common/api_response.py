from rest_framework.response import Response
from rest_framework import status as http_status


def api_response(data=None, message=None, success=True, status=http_status.HTTP_200_OK, errors=None):
    """
    Standardized API response format.
    
    Always returns: { "success": bool, "data": ..., "message": ... }
    On error:       { "success": false, "error": "...", "message": "..." }
    """
    if not success:
        payload = {
            "success": False,
            "error": errors or message or "An error occurred",
        }
        if message:
            payload["message"] = message
        return Response(payload, status=status)

    payload = {
        "success": True,
        "data": data,
    }
    if message:
        payload["message"] = message
    return Response(payload, status=status)


def error_response(message, status=http_status.HTTP_400_BAD_REQUEST, error_code=None):
    """Shorthand for error responses."""
    payload = {
        "success": False,
        "error": message,
    }
    if error_code:
        payload["error_code"] = error_code
    return Response(payload, status=status)
