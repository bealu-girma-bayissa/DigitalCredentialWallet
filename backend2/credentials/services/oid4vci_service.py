"""Simple OpenID4VCI service that returns issuer metadata as a dict."""
from __future__ import annotations

from credentials.models.types import CredentialType


class OID4VCIService:
    """Builds `.well-known/openid-credential-issuer` metadata."""

    def get_issuer_metadata(self, base_url: str) -> dict:
        """Return a minimal OID4VCI metadata document."""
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
            "credential_configurations_supported": configurations,
        }
