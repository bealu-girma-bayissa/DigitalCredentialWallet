"""
URL routing for DID API endpoints.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from dids.views import DIDViewSet

router = DefaultRouter()
router.register(r'', DIDViewSet, basename='did')

urlpatterns = [
    path('', include(router.urls)),
]
