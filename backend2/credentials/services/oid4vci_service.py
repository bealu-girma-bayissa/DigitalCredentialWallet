"""Simple OpenID4VCI service that returns issuer metadata as a dict."""
from __future__ import annotations

from credentials.models.types import CredentialType


class OID4VCIService:
    """Builds `.well-known/openid-credential-issuer` metadata."""

    def get_issuer_metadata(self, base_url: str) -> dict:
        """Return OID4VCI issuer metadata."""
        credential_types = CredentialType.objects.filter(is_active=True)
        configurations = {}
        for credential_type in credential_types:
            config_id = credential_type.name.replace(" ", "")
            format_name = "dc+sd-jwt" if credential_type.format == CredentialType.Format.SD_JWT else "jwt_vc_json"
            configurations[config_id] = {
                "format": format_name,
                "scope": f"credential:{config_id}",
                "credential_definition": {"type": ["VerifiableCredential", credential_type.name]},
            }

        return {
            "credential_issuer": base_url,
            "credential_endpoint": f"{base_url}/api/credentials/oid4vci/credential",
            "authorization_servers": [base_url],
            "grants_supported": [
                "urn:ietf:params:oauth:grant-type:pre-authorized_code",
                "authorization_code",
            ],
            "token_endpoint": f"{base_url}/api/auth/login/",
            "credential_configurations_supported": configurations,
        }

    def get_openid_configuration(self, base_url: str) -> dict:
        """Return a minimal OIDC discovery document for wallet interoperability."""
        return {
            "issuer": base_url,
            "authorization_endpoint": f"{base_url}/api/auth/login/",
            "token_endpoint": f"{base_url}/api/auth/login/",
            "jwks_uri": f"{base_url}/api/credentials/oid4vci/jwks",
            "response_types_supported": ["code", "token"],
            "subject_types_supported": ["public"],
            "id_token_signing_alg_values_supported": ["EdDSA"],
            "grant_types_supported": [
                "authorization_code",
                "urn:ietf:params:oauth:grant-type:pre-authorized_code",
            ],
        }
