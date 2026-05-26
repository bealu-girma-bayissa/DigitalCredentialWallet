from __future__ import annotations

import re
from uuid import UUID
from urllib.parse import parse_qs, urlparse

from rest_framework import serializers
from verification.models import Presentation, PresentationCredential


class PresentationCredentialSerializer(serializers.ModelSerializer):
    """Serializer for the link between presentation and credential."""

    credential_uuid = serializers.CharField(
        source="credential.credential_uuid", read_only=True
    )
    credential_type = serializers.CharField(
        source="credential.type_name", read_only=True
    )

    class Meta:
        model = PresentationCredential
        fields = ["id", "credential", "credential_uuid", "credential_type", "disclosed_claims"]


class PresentationSerializer(serializers.ModelSerializer):
    """
    Serializer for the Presentation model.
    Includes related credentials shared within it.
    """

    wallet_name = serializers.CharField(source="wallet.name", read_only=True)
    verifier_org_name = serializers.CharField(source="verifier_org.name", read_only=True)
    credentials = PresentationCredentialSerializer(many=True, read_only=True)
    status = serializers.CharField(source="verification_result.status", read_only=True, default="pending")
    is_verified = serializers.SerializerMethodField()

    def get_is_verified(self, obj) -> bool:
        return hasattr(obj, "verification_result") and obj.verification_result.status == "success"

    class Meta:
        model = Presentation
        fields = [
            "id",
            "wallet",
            "wallet_name",
            "holder_did",
            "verifier_org",
            "verifier_org_name",
            "verification_request",
            "status",
            "is_verified",
            "purpose",
            "disclosed_claims_snapshot",
            "presentation_jwt",
            "credentials",
            "is_holder_initiated",
            "callback_url",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class HolderInitiatedPresentationSerializer(serializers.Serializer):
    """
    Serializer to generate a Holder Initiated Presentation (no verifier yet).
    """
    credential_ids = serializers.ListField(
        child=serializers.UUIDField(),
        help_text="IDs of credentials the holder wants to share via QR/link."
    )
    callback_url = serializers.URLField(
        required=False,
        allow_null=True,
        help_text="Optional URL to notify the wallet after verification."
    )
    expires_in_minutes = serializers.IntegerField(
        required=False,
        default=60,
        help_text="Minutes this QR/Link remains valid. Default is 60 (1 hour)."
    )
    disclosed_claims = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        help_text="Claim names the holder consents to share."
    )


class VerifierScanPresentationSerializer(serializers.Serializer):
    """
    Serializer used by Verifier when scanning/pasting the holder's presentation.
    """
    UUID_PATTERN = re.compile(
        r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"
    )
    presentation_id = serializers.UUIDField(
        required=False,
        allow_null=True,
        help_text="The ID (from scanned QR/Link) of the presentation to verify."
    )
    presentation_link = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text="Optional full holder-shared link containing presentation id in query or path."
    )
    qr_content = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text="Optional raw scanned QR text content."
    )
    # Frontend alias fields for compatibility
    link = serializers.CharField(required=False, allow_blank=True, write_only=True)
    scan_data = serializers.CharField(required=False, allow_blank=True, write_only=True)
    scanned_text = serializers.CharField(required=False, allow_blank=True, write_only=True)
    qr_image = serializers.ImageField(
        required=False,
        allow_null=True,
        help_text="Optional uploaded QR image. Requires pyzbar backend support."
    )

    def _extract_uuid_from_text(self, raw_text: str):
        text = (raw_text or "").strip()
        if not text:
            return None

        # If the scanner returns plain UUID, accept it.
        try:
            return UUID(text)
        except (TypeError, ValueError):
            pass

        def _as_uuid(candidate):
            try:
                return UUID(str(candidate))
            except (TypeError, ValueError):
                return None

        parsed = urlparse(text)
        query = parse_qs(parsed.query)

        candidates = [
            query.get("id", [None])[0],
            query.get("presentation_id", [None])[0],
            query.get("presentationId", [None])[0],
        ]

        for nested_param in (
            "request_uri",
            "presentation_uri",
            "url",
            "link",
            "target",
            "redirect_uri",
        ):
            nested = query.get(nested_param, [None])[0]
            if nested:
                nested_match = self._extract_uuid_from_text(nested)
                if nested_match is not None:
                    return nested_match

        path_segments = [segment for segment in parsed.path.rstrip("/").split("/") if segment]
        candidates.extend(path_segments[-2:])

        for candidate in candidates:
            parsed_uuid = _as_uuid(candidate)
            if parsed_uuid is not None:
                return parsed_uuid

        match = self.UUID_PATTERN.search(text)
        if match:
            return _as_uuid(match.group(0))
        return None

    def _extract_uuid_from_image(self, image_file):
        try:
            from PIL import Image
            from pyzbar.pyzbar import decode
        except Exception:
            raise serializers.ValidationError(
                {"qr_image": "QR image decoding backend is unavailable. Send qr_content or presentation_link."}
            )

        try:
            img = Image.open(image_file)
            decoded = decode(img)
        except Exception:
            raise serializers.ValidationError({"qr_image": "Invalid QR image file."})

        if not decoded:
            raise serializers.ValidationError({"qr_image": "No QR code detected in the uploaded image."})

        raw_text = decoded[0].data.decode("utf-8", errors="ignore")
        extracted = self._extract_uuid_from_text(raw_text)
        if extracted is None:
            raise serializers.ValidationError({"qr_image": "QR was decoded, but no valid presentation UUID was found."})
        return extracted

    def validate(self, attrs):
        presentation_id = attrs.get("presentation_id")
        presentation_link = (attrs.get("presentation_link") or "").strip()
        qr_content = (attrs.get("qr_content") or "").strip()

        # Accept common alias keys from frontend payloads.
        if not presentation_link:
            presentation_link = (attrs.get("link") or "").strip()
        if not qr_content:
            qr_content = (attrs.get("scan_data") or attrs.get("scanned_text") or "").strip()

        qr_image = attrs.get("qr_image")

        if presentation_id:
            return attrs

        # Try link first
        extracted = self._extract_uuid_from_text(presentation_link)
        if extracted is not None:
            attrs["presentation_id"] = extracted
            return attrs

        # Then try raw scanned QR content
        extracted = self._extract_uuid_from_text(qr_content)
        if extracted is not None:
            attrs["presentation_id"] = extracted
            return attrs

        # Finally try uploaded QR image
        if qr_image is not None:
            attrs["presentation_id"] = self._extract_uuid_from_image(qr_image)
            return attrs

        if not presentation_link and not qr_content:
            raise serializers.ValidationError(
                {"presentation_id": "Provide presentation_id, presentation_link, qr_content, or qr_image."}
            )

        raise serializers.ValidationError(
            {"presentation_link": "Could not extract a valid presentation UUID from provided scan data."}
        )


class PresentationHistorySerializer(serializers.Serializer):
    """
    Serializer for the Holder's 'History' view.
    """
    timestamp = serializers.DateTimeField(source='created_at')
    verifier_org_name = serializers.CharField()
    credential_types = serializers.ListField(child=serializers.CharField())
    status = serializers.CharField()
    presentation_id = serializers.UUIDField()



class PresentationCreateSerializer(serializers.Serializer):
    """
    Input serializer for creating a new presentation.
    A holder specifies which credentials they are sharing.
    """

    credential_ids = serializers.ListField(
        child=serializers.UUIDField(),
        help_text="The IDs of the credentials to be included in the presentation.",
    )
    verifier_org_id = serializers.UUIDField(
        required=False,
        allow_null=True,
        help_text="Target organization ID if not provided by a request.",
    )
    verification_request_id = serializers.UUIDField(
        required=False,
        allow_null=True,
        help_text="Optional ID of a specific verification request being fulfilled.",
    )
    disclosed_claims = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        allow_null=True,
        help_text="Optional list of specific claim names to disclose (selective disclosure).",
    )
