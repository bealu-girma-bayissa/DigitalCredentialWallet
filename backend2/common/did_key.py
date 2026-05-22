"""
W3C did:key method utilities (Ed25519).

Format: did:key:z{base58btc(multicodec-prefix || raw-public-key)}
Multicodec prefix for Ed25519: 0xed 0x01

See: https://w3c-ccg.github.io/did-method-key/
"""

from __future__ import annotations

import base64
import binascii
from typing import Optional

from cryptography.hazmat.backends import default_backend
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ed25519

ED25519_MULTICODEC_PREFIX = bytes([0xED, 0x01])
_BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"


def _b58encode(data: bytes) -> str:
    """Encode bytes using Bitcoin base58 (base58btc)."""
    if not data:
        return ""

    num = int.from_bytes(data, "big")
    encoded = ""
    while num > 0:
        num, rem = divmod(num, 58)
        encoded = _BASE58_ALPHABET[rem] + encoded

    pad = 0
    for byte in data:
        if byte == 0:
            pad += 1
        else:
            break

    return (_BASE58_ALPHABET[0] * pad) + (encoded or _BASE58_ALPHABET[0])


def _b58decode(value: str) -> bytes:
    """Decode a base58btc string."""
    num = 0
    for char in value:
        num = num * 58 + _BASE58_ALPHABET.index(char)

    hex_str = "%x" % num
    if len(hex_str) % 2:
        hex_str = "0" + hex_str
    decoded = bytes.fromhex(hex_str) if hex_str else b""

    pad = 0
    for char in value:
        if char == _BASE58_ALPHABET[0]:
            pad += 1
        else:
            break
    return (b"\x00" * pad) + decoded


def _raw_ed25519_public_key_from_pem(public_key_pem: str) -> bytes:
    """Extract 32-byte Ed25519 public key from PEM or raw base64."""
    value = (public_key_pem or "").strip()
    if "BEGIN PUBLIC KEY" in value:
        public_key = serialization.load_pem_public_key(
            value.encode("utf-8"),
            backend=default_backend(),
        )
        if not isinstance(public_key, ed25519.Ed25519PublicKey):
            raise ValueError("Public key must be Ed25519")
        return public_key.public_bytes(
            encoding=serialization.Encoding.Raw,
            format=serialization.PublicFormat.Raw,
        )

    try:
        raw = base64.b64decode(value)
    except (ValueError, binascii.Error) as exc:
        raise ValueError("Invalid Ed25519 public key") from exc

    if len(raw) != 32:
        raise ValueError("Ed25519 public key must be 32 bytes")
    return raw


def generate_did_key_from_public_key_pem(public_key_pem: str) -> str:
    """Create a spec-aligned did:key from an Ed25519 public key."""
    public_key_bytes = _raw_ed25519_public_key_from_pem(public_key_pem)
    multicodec = ED25519_MULTICODEC_PREFIX + public_key_bytes
    return f"did:key:z{_b58encode(multicodec)}"


def extract_public_key_pem_from_did_key(did: str) -> Optional[str]:
    """Return base64-encoded raw public key bytes extracted from did:key."""
    if not did or not did.startswith("did:key:z"):
        return None
    try:
        multicodec = _b58decode(did[9:])
        if len(multicodec) < 34 or multicodec[:2] != ED25519_MULTICODEC_PREFIX:
            return None
        public_key_bytes = multicodec[2:]
        if len(public_key_bytes) != 32:
            return None
        return base64.b64encode(public_key_bytes).decode("ascii")
    except (ValueError, IndexError):
        return None


def build_did_key_document(did: str, public_key_pem: str) -> dict:
    """Build a minimal W3C DID document for did:key."""
    verification_method_id = f"{did}#{did[9:]}"
    multibase = did[8:]  # includes leading z (multibase prefix)
    return {
        "@context": [
            "https://www.w3.org/ns/did/v1",
            "https://w3id.org/security/suites/ed25519-2020/v1",
        ],
        "id": did,
        "verificationMethod": [
            {
                "id": verification_method_id,
                "type": "Ed25519VerificationKey2020",
                "controller": did,
                "publicKeyMultibase": multibase,
            }
        ],
        "authentication": [verification_method_id],
        "assertionMethod": [verification_method_id],
        "capabilityDelegation": [verification_method_id],
        "capabilityInvocation": [verification_method_id],
    }


def resolve_did_key_locally(did: str, public_key_pem: str) -> Optional[dict]:
    """Resolve did:key when the public key is known locally."""
    if not did.startswith("did:key:"):
        return None
    extracted = extract_public_key_pem_from_did_key(did)
    if not extracted:
        return None
    try:
        local_raw = _raw_ed25519_public_key_from_pem(public_key_pem)
        if base64.b64encode(local_raw).decode("ascii") != extracted:
            return None
    except ValueError:
        return None
    return build_did_key_document(did, public_key_pem)
