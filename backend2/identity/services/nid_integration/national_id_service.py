import time
import logging
from functools import wraps

import requests
from django.conf import settings
from django.core.cache import cache

logger = logging.getLogger(__name__)


class NationalIDServiceError(ValueError):
    """Raised when the upstream NID service returns an error."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.status_code = status_code


class CircuitBreaker:
    """
    Simple circuit breaker for external service calls.
    After `failure_threshold` consecutive failures, the circuit
    opens and all calls fail fast for `reset_timeout` seconds.
    """

    def __init__(self, name: str, failure_threshold: int = 3, reset_timeout: int = 60):
        self.name = name
        self.failure_threshold = failure_threshold
        self.reset_timeout = reset_timeout

    def _cache_key(self, suffix: str) -> str:
        return f"circuit_breaker:{self.name}:{suffix}"

    @property
    def is_open(self) -> bool:
        opened_at = cache.get(self._cache_key("opened_at"))
        if opened_at is None:
            return False
        if time.time() - opened_at > self.reset_timeout:
            cache.delete(self._cache_key("opened_at"))
            cache.delete(self._cache_key("failure_count"))
            return False
        return True

    def record_failure(self):
        key = self._cache_key("failure_count")
        count = cache.get(key, 0) + 1
        cache.set(key, count, self.reset_timeout * 2)
        if count >= self.failure_threshold:
            cache.set(self._cache_key("opened_at"), time.time(), self.reset_timeout * 2)
            logger.warning("Circuit breaker %s OPENED after %d failures", self.name, count)

    def record_success(self):
        cache.delete(self._cache_key("failure_count"))
        cache.delete(self._cache_key("opened_at"))


def circuit_breaker(name: str, fallback_return=None):
    """Decorator that wraps a method with circuit breaker logic."""
    breaker = CircuitBreaker(name)

    def decorator(func):
        @wraps(func)
        def wrapper(self, *args, **kwargs):
            if breaker.is_open:
                logger.warning("Circuit breaker %s is open — returning fallback", name)
                if fallback_return is not None:
                    return fallback_return
                raise NationalIDServiceError(
                    f"NID service is temporarily unavailable (circuit open). "
                    f"Please try again later.",
                    status_code=503,
                )
            try:
                result = func(self, *args, **kwargs)
                breaker.record_success()
                return result
            except (requests.RequestException, NationalIDServiceError) as e:
                breaker.record_failure()
                raise
        return wrapper
    return decorator


class NationalIDService:
    """
    Dedicated service to handle communication with the External/Simulated
    National ID system.

    Implements:
    - Caching of profile data to reduce external calls
    - Circuit breaker to handle service outages gracefully
    - Retry with exponential backoff
    - Graceful fallback to cached data
    """

    DEFAULT_BASE_URL = 'http://localhost:8001/nid'

    def __init__(self, base_url: str | None = None):
        configured_base_url = base_url or getattr(settings, 'NID_SERVICE_URL', self.DEFAULT_BASE_URL)
        self.base_url = configured_base_url.rstrip('/')
        self._session = requests.Session()
        self._session.timeout = 5

    def _build_url(self, path: str) -> str:
        return f"{self.base_url}/{path.strip('/')}/"

    @staticmethod
    def _extract_error_message(response: requests.Response) -> str:
        try:
            payload = response.json()
        except ValueError:
            return response.text.strip() or response.reason

        if isinstance(payload, dict):
            return payload.get('error') or payload.get('message') or response.reason

        return response.reason

    def _raise_service_error(self, response: requests.Response, fin: str, error_label: str):
        if response.status_code == 404:
            raise NationalIDServiceError(
                f"FIN {fin} was not found in the NID service",
                status_code=response.status_code,
            )

        raise NationalIDServiceError(
            f"NID Service {error_label} Error: {self._extract_error_message(response)}",
            status_code=response.status_code,
        )

    def _request_with_retry(self, method: str, url: str, **kwargs) -> requests.Response:
        """Make an HTTP request with exponential backoff retry."""
        max_retries = 2
        for attempt in range(max_retries + 1):
            try:
                response = self._session.request(method, url, **kwargs)
                return response
            except requests.RequestException as e:
                if attempt < max_retries:
                    wait = 2 ** attempt
                    logger.warning("NID request failed (attempt %d/%d): %s. Retrying in %ds...",
                                   attempt + 1, max_retries + 1, e, wait)
                    time.sleep(wait)
                else:
                    raise
        raise RuntimeError("unreachable")

    @circuit_breaker("nid_check_fin")
    def check_fin(self, fin: str) -> dict:
        """Triggers an OTP for the given FIN."""
        try:
            response = self._request_with_retry(
                'GET', self._build_url('check-fin'), params={"fin": fin}
            )
        except requests.RequestException as e:
            raise NationalIDServiceError(f"NID Service Check Error: {str(e)}")

        if not response.ok:
            self._raise_service_error(response, fin, 'Check')

        try:
            return response.json()
        except ValueError as e:
            raise NationalIDServiceError(f"NID Service Check Error: Invalid JSON response: {str(e)}")

    @circuit_breaker("nid_verify_otp")
    def verify_otp(self, fin: str, otp: str) -> bool:
        """Verifies the OTP for a specific FIN."""
        try:
            response = self._request_with_retry(
                'GET', self._build_url('verify-otp'), params={"fin": fin, "otp": otp}
            )
        except requests.RequestException as e:
            raise NationalIDServiceError(f"NID Service Verify Error: {str(e)}")

        if response.ok:
            try:
                return response.json().get('verified', False)
            except ValueError as e:
                raise NationalIDServiceError(f"NID Service Verify Error: Invalid JSON response: {str(e)}")

        try:
            payload = response.json()
        except ValueError:
            payload = None

        if isinstance(payload, dict) and payload.get('verified') is False:
            return False

        self._raise_service_error(response, fin, 'Verify')

    @circuit_breaker("nid_get_profile", fallback_return=None)
    def get_profile(self, fin: str) -> dict:
        """Fetches the full verified profile data from NID."""
        cached = cache.get(f"nid_profile_{fin}")
        if cached and isinstance(cached, dict) and cached.get('full_name'):
            logger.debug("Returning cached NID profile for %s", fin)
            return cached

        try:
            response = self._request_with_retry(
                'GET', self._build_url('get-profile'), params={"fin": fin}
            )
        except requests.RequestException as e:
            cached_profile = cache.get(f"nid_profile_{fin}")
            if cached_profile:
                logger.warning("NID fetch failed, returning stale cache for %s", fin)
                return cached_profile
            raise NationalIDServiceError(f"NID Service Profile Error: {str(e)}")

        if not response.ok:
            cached_profile = cache.get(f"nid_profile_{fin}")
            if cached_profile:
                logger.warning("NID returned error, returning stale cache for %s", fin)
                return cached_profile
            self._raise_service_error(response, fin, 'Profile')

        try:
            data = response.json()
            cache.set(f"nid_profile_{fin}", data, timeout=600)
            return data
        except ValueError as e:
            raise NationalIDServiceError(f"NID Service Profile Error: Invalid JSON response: {str(e)}")
