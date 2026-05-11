"""
Trust Registry URL Configuration
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    IssuerAccreditationViewSet,
    CredentialTypeAuthorizationViewSet,
    VerifierAuthorizationViewSet,
    TrustRegistryQueryViewSet,
)

router = DefaultRouter()
router.register(
    r'issuer-accreditations',
    IssuerAccreditationViewSet,
    basename='issuer-accreditation'
)
router.register(
    r'credential-type-authorizations',
    CredentialTypeAuthorizationViewSet,
    basename='credential-type-authorization'
)
router.register(
    r'verifier-authorizations',
    VerifierAuthorizationViewSet,
    basename='verifier-authorization'
)
router.register(
    r'query',
    TrustRegistryQueryViewSet,
    basename='trust-registry-query'
)

urlpatterns = [
    path('', include(router.urls)),
]
