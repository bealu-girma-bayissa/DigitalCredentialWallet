"""
Django app configuration for DID (Decentralized Identifier) infrastructure.
"""

from django.apps import AppConfig


class DidsConfig(AppConfig):
    """Configuration for the dids app."""
    
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'dids'
    verbose_name = 'DID Infrastructure'
