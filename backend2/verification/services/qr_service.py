"""
verification/services/qr_service.py

QR code generator service for verification requests.

Generates a base64-encoded PNG QR code that encodes the verification
URL a holder scans to submit their presentation.

Dependencies:
    pip install qrcode[pil]
"""
from __future__ import annotations

import base64
import io

from verification.models import VerificationRequest


class QRGeneratorService:
    """Generates QR codes for VerificationRequest objects."""

    DEFAULT_BASE_URL = "http://localhost:5173"

    def generate_for_request(
        self,
        verification_request: VerificationRequest,
        base_url: str | None = None,
        box_size: int = 10,
        border: int = 4,
    ) -> dict:
        """
        Generate a QR code for a verification request.

        Returns a dict with:
            - qr_data_url: base64 PNG data URL (embed directly in <img src="...">)
            - verification_url: the URL encoded in the QR
            - request_code: the short code for the request
        """
        try:
            import qrcode
        except ImportError:
            raise RuntimeError(
                "qrcode package is required. Install it with: pip install qrcode[pil]"
            )

        base = (base_url or self.DEFAULT_BASE_URL).rstrip("/")
        # Encode presentation ID (which is the verification request ID)
        verification_url = f"{base}/verify/p/{verification_request.id}"

        qr = qrcode.QRCode(
            version=None,  # auto-size
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=box_size,
            border=border,
        )
        qr.add_data(verification_url)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")

        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)

        b64 = base64.b64encode(buffer.read()).decode("utf-8")
        data_url = f"data:image/png;base64,{b64}"

        return {
            "qr_data_url": data_url,
            "verification_url": verification_url,
            "request_code": verification_request.request_code,
            "request_id": str(verification_request.id),
            "expires_at": verification_request.expires_at.isoformat(),
        }

    def generate_raw_bytes(
        self,
        verification_request: VerificationRequest,
        base_url: str | None = None,
    ) -> bytes:
        """Returns raw PNG bytes — useful for file download responses."""
        try:
            import qrcode
        except ImportError:
            raise RuntimeError("qrcode package is required. Install it with: pip install qrcode[pil]")

        base = (base_url or self.DEFAULT_BASE_URL).rstrip("/")
        # Encode presentation ID (which is the verification request ID)
        verification_url = f"{base}/verify/p/{verification_request.id}"

        qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=4)
        qr.add_data(verification_url)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        return buffer.getvalue()
