"""Pytest configuration — initialize Django before test collection."""

import os

import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'digital_wallet.settings')
django.setup()
