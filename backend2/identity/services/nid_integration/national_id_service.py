import requests
from django.conf import settings

class NationalIDServiceError(ValueError):
    """Raised when the upstream NID service returns an error."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.status_code = status_code


class NationalIDService:
    """
    Dedicated service to handle communication with the External/Simulated 
    National ID system.
    """
    DEFAULT_BASE_URL = 'http://localhost:8001/nid'

    def __init__(self, base_url: str | None = None):
        configured_base_url = base_url or getattr(settings, 'NID_SERVICE_URL', self.DEFAULT_BASE_URL)
        self.base_url = configured_base_url.rstrip('/')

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

    def check_fin(self, fin: str) -> dict:
        """Triggers an OTP for the given FIN."""
        try:
            response = requests.get(self._build_url('check-fin'), params={"fin": fin}, timeout=5)
        except requests.RequestException as e:
            raise NationalIDServiceError(f"NID Service Check Error: {str(e)}")

        if not response.ok:
            self._raise_service_error(response, fin, 'Check')

        try:
            return response.json()
        except ValueError as e:
            raise NationalIDServiceError(f"NID Service Check Error: Invalid JSON response: {str(e)}")

    def verify_otp(self, fin: str, otp: str) -> bool:
        """Verifies the OTP for a specific FIN."""
        try:
            response = requests.get(self._build_url('verify-otp'), params={"fin": fin, "otp": otp}, timeout=5)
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

    def get_profile(self, fin: str) -> dict:
        """Fetches the full verified profile data from NID."""
        try:
            response = requests.get(self._build_url('get-profile'), params={"fin": fin}, timeout=5)
        except requests.RequestException as e:
            raise NationalIDServiceError(f"NID Service Profile Error: {str(e)}")

        if not response.ok:
            self._raise_service_error(response, fin, 'Profile')

        try:
            return response.json()
        except ValueError as e:
            raise NationalIDServiceError(f"NID Service Profile Error: Invalid JSON response: {str(e)}")
