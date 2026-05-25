import logging
from functools import wraps
from django.conf import settings
from django.http import HttpRequest

logger = logging.getLogger(__name__)


class CaptchaService:
    """
    CAPTCHA verification service.
    Supports Google reCAPTCHA v2/v3 with graceful degradation.
    When CAPTCHA is not configured, checks are skipped (dev mode).
    """

    VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify"

    @classmethod
    def is_enabled(cls) -> bool:
        return bool(getattr(settings, "RECAPTCHA_SECRET_KEY", None))

    @classmethod
    def verify_token(cls, token: str | None) -> bool:
        if not cls.is_enabled():
            logger.warning("CAPTCHA not configured — skipping verification")
            return True

        if not token:
            logger.warning("CAPTCHA token missing")
            return False

        try:
            import requests
            response = requests.post(cls.VERIFY_URL, data={
                "secret": settings.RECAPTCHA_SECRET_KEY,
                "response": token,
            }, timeout=5)
            result = response.json()
            if not result.get("success"):
                logger.warning("CAPTCHA verification failed: %s", result.get("error-codes"))
            return result.get("success", False)
        except requests.RequestException as e:
            logger.error("CAPTCHA service error: %s", e)
            return False


def require_captcha(token_source: str = "request"):
    """
    Decorator that validates a CAPTCHA token from the request.
    
    Args:
        token_source: Where to extract the token from.
            "request" means request.data.get('captcha_token')
            "header" means request.META.get('HTTP_X_CAPTCHA_TOKEN')
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if token_source == "header":
                token = request.META.get("HTTP_X_CAPTCHA_TOKEN")
            else:
                token = request.data.get("captcha_token") if hasattr(request, "data") else None

            if not CaptchaService.verify_token(token):
                from rest_framework.response import Response
                from rest_framework import status
                return Response(
                    {"success": False, "error": "CAPTCHA verification failed"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator
