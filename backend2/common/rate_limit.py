import logging
from functools import wraps
from django.conf import settings
from django.core.cache import cache

logger = logging.getLogger(__name__)


class RateLimiter:
    """
    Simple sliding window rate limiter using Django's cache backend.
    Falls back gracefully when cache is unavailable.

    Usage:
        limiter = RateLimiter(max_requests=5, window_seconds=60)
        if not limiter.allow("otp:123456789"):
            return Response({"error": "Too many requests"}, status=429)
    """

    def __init__(self, max_requests: int = 5, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds

    def allow(self, key: str) -> bool:
        cache_key = f"ratelimit:{key}"
        try:
            current = cache.get(cache_key, 0)
            if current >= self.max_requests:
                return False
            cache.set(cache_key, current + 1, self.window_seconds)
            return True
        except Exception as e:
            logger.error("Rate limiter error for key %s: %s", key, e)
            return True


def rate_limit(max_requests: int = 5, window_seconds: int = 60, key_func=None):
    """
    Decorator that rate-limits a view function.

    Args:
        max_requests: Maximum requests in the window.
        window_seconds: Time window in seconds.
        key_func: Callable(request) that returns a rate limit key.
                  Defaults to request.META['REMOTE_ADDR'].
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if key_func:
                rl_key = key_func(request)
            else:
                ip = request.META.get("REMOTE_ADDR", "unknown")
                rl_key = f"ip:{ip}"

            limiter = RateLimiter(max_requests=max_requests, window_seconds=window_seconds)
            if not limiter.allow(rl_key):
                from rest_framework.response import Response
                from rest_framework import status
                return Response(
                    {"success": False, "error": "Too many requests. Please try again later."},
                    status=status.HTTP_429_TOO_MANY_REQUESTS,
                )
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator
