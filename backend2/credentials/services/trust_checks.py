"""Trust registry checks before credential issuance."""

from __future__ import annotations

from django.conf import settings

from trust_registry.models import CredentialTypeAuthorization, IssuerAccreditation
from trust_registry.services import TrustRegistryQueryService


def assert_issuer_may_issue(organization, credential_type) -> None:
    if not getattr(settings, 'TRUST_REGISTRY_ENFORCE_ISSUANCE', True):
        return
    """
    Ensure organization has valid issuer accreditation and may issue this credential type.
    If the issuer has credential-type authorizations configured, the type must be authorized.
  If none are configured, accreditation alone is sufficient.
    """
    issuer_did = (organization.organization_did or '').strip()
    if not issuer_did:
        raise ValueError('Organization does not have an issuer DID configured.')

    try:
        accreditation = organization.issuer_accreditation
    except IssuerAccreditation.DoesNotExist:
        raise ValueError(
            'Organization is not accredited in the trust registry. '
            'Contact platform admin to approve issuer accreditation.'
        )

    if not accreditation.is_valid():
        raise ValueError('Issuer accreditation is expired or not in approved status.')

    has_type_rules = CredentialTypeAuthorization.objects.filter(
        issuer_accreditation=accreditation,
    ).exists()

    if has_type_rules:
        if not TrustRegistryQueryService.can_issue_credential_type(
            issuer_did,
            str(credential_type.id),
        ):
            raise ValueError(
                f"Organization is not authorized to issue credential type '{credential_type.name}'."
            )
