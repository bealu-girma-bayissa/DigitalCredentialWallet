from __future__ import annotations

import json
from typing import Any

from common.jwt_service import JWTService


def extract_credential_payload(credential_token: str | None) -> dict[str, Any] | None:
    """Extract credential payload from either JWT-VC string or legacy JSON token."""
    if not credential_token:
        return None

    token = str(credential_token).strip()
    if not token:
        return None

    if token.count(".") == 2:
        payload = JWTService.extract_jwt_payload(token, verify=False)
        if isinstance(payload, dict):
            return payload

    try:
        decoded = json.loads(token)
    except (TypeError, json.JSONDecodeError):
        return None

    if not isinstance(decoded, dict):
        return None

    payload = decoded.get("payload", decoded)
    return payload if isinstance(payload, dict) else None


def extract_credential_subject(payload: dict[str, Any] | None) -> dict[str, Any]:
    """Extract credentialSubject from JWT-VC (`vc`) or legacy payload shape."""
    if not isinstance(payload, dict):
        return {}

    vc_obj = payload.get("vc")
    if isinstance(vc_obj, dict):
        subject = vc_obj.get("credentialSubject")
    else:
        subject = payload.get("credentialSubject")

    if isinstance(subject, dict):
        return subject
    if isinstance(subject, list):
        for item in subject:
            if isinstance(item, dict):
                return item
    return {}


def extract_credential_issuer(payload: dict[str, Any] | None) -> str:
    """Extract issuer DID from JWT-VC (`iss`/`vc.issuer`) or legacy payload (`issuer`)."""
    if not isinstance(payload, dict):
        return ""

    if isinstance(payload.get("iss"), str):
        return payload["iss"]
    if isinstance(payload.get("issuer"), str):
        return payload["issuer"]

    vc_obj = payload.get("vc")
    if isinstance(vc_obj, dict) and isinstance(vc_obj.get("issuer"), str):
        return vc_obj["issuer"]
    return ""
