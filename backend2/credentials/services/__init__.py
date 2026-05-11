"""
credentials/services/__init__.py

Re-exports all service classes so that existing code that imports from
`credentials.services` continues to work without any changes.

Example (still valid after refactor):
    from credentials.services import CredentialService
"""
from .schema_service import SchemaService
from .issuance_service import IssuanceService
from .revocation_service import RevocationService
from .request_service import RequestService
from .oid4vci_service import OID4VCIService
from .template_service import TemplateService
from .template_issuance_service import TemplateIssuanceService
from .issuance_stats_service import IssuanceStatsService

# ---------------------------------------------------------------------------
# Backward-compatibility alias
# The old code used a single CredentialService class.  We keep that name
# pointing to IssuanceService (which is the largest piece) so that any
# existing imports using `CredentialService` still resolve without errors.
# ---------------------------------------------------------------------------
CredentialService = IssuanceService

__all__ = [
    "SchemaService",
    "IssuanceService",
    "RevocationService",
    "RequestService",
    "OID4VCIService",
    "TemplateService",
    "TemplateIssuanceService",
    "IssuanceStatsService",
    "CredentialService",
]
