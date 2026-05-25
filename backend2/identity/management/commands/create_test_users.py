"""
Create default test users for all web portals (README accounts).

Usage:
    python manage.py create_test_users

Creates or updates:
  - Admin:   admin@system.com / admin123
  - Holder:  holder@example.com / password123 (+ identity, wallet, DID)
  - Issuer:  issuer@university.edu / password123 (+ approved issuer org)
  - Verifier: verifier@government.gov / password123 (+ approved verifier org)

Prerequisite: run `python manage.py seed_org_types` first (or this command will create minimal types).
"""
from __future__ import annotations

import uuid

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from common.crypto_utils import KeyGenerationService, encrypt_private_key
from identity.models import DID, HolderIdentity, Wallet
from organizations.models import Organization, OrganizationMember, OrganizationType
from organizations.services.admin.approve import approve_organization

User = get_user_model()

TEST_USERS = [
    {
        'email': 'admin@system.com',
        'password': 'admin123',
        'role': 'admin',
        'first_name': 'System',
        'last_name': 'Admin',
        'is_staff': True,
        'is_superuser': True,
    },
    {
        'email': 'holder@example.com',
        'password': 'password123',
        'role': 'holder',
        'first_name': 'Test',
        'last_name': 'Holder',
        'national_id': '123456789012',
        'national_id_verified': True,
    },
    {
        'email': 'issuer@university.edu',
        'password': 'password123',
        'role': 'issuer',
        'first_name': 'Test',
        'last_name': 'Issuer',
        'org_key': 'issuer',
    },
    {
        'email': 'verifier@government.gov',
        'password': 'password123',
        'role': 'verifier',
        'first_name': 'Test',
        'last_name': 'Verifier',
        'org_key': 'verifier',
    },
]

ORG_FIXTURES = {
    'issuer': {
        'name': 'Test University',
        'organization_did': 'did:web:university.edu',
        'official_email': 'issuer@university.edu',
        'registration_role': 'issuer',
        'type_name': 'University',
        'use_case': 'Issue academic degrees and transcripts for testing',
    },
    'verifier': {
        'name': 'Test Government Verifier',
        'organization_did': 'did:web:government.gov',
        'official_email': 'verifier@government.gov',
        'registration_role': 'verifier',
        'type_name': 'Government Agency',
        'use_case': 'Verify credentials for testing',
    },
}


class Command(BaseCommand):
    help = 'Create README test users for admin, holder, issuer, and verifier portals'

    def add_arguments(self, parser):
        parser.add_argument(
            '--reset-passwords',
            action='store_true',
            help='Reset passwords even if users already exist',
        )

    def handle(self, *args, **options):
        reset_passwords = options['reset_passwords']
        with transaction.atomic():
            self._ensure_org_types()
            admin_user = self._upsert_user(TEST_USERS[0], reset_passwords)
            holder_user = self._upsert_user(TEST_USERS[1], reset_passwords)
            self._ensure_holder_profile(holder_user)
            issuer_user = self._upsert_user(TEST_USERS[2], reset_passwords)
            verifier_user = self._upsert_user(TEST_USERS[3], reset_passwords)
            issuer_org = self._ensure_org('issuer', issuer_user, admin_user)
            verifier_org = self._ensure_org('verifier', verifier_user, admin_user)
            if issuer_org.status != 'approved':
                approve_organization(admin_user, issuer_org.id, trust_level='high')
            if verifier_org.status != 'approved':
                approve_organization(admin_user, verifier_org.id, trust_level='medium')

        self._print_summary()

    def _ensure_org_types(self):
        for name, description in (
            ('University', 'Higher education institutions'),
            ('Government Agency', 'Government bodies and ministries'),
        ):
            OrganizationType.objects.get_or_create(
                name=name,
                defaults={'description': description, 'is_active': True},
            )

    def _upsert_user(self, spec: dict, reset_passwords: bool) -> User:
        email = spec['email']
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': email.split('@')[0],
                'role': spec['role'],
                'user_status': 'active',
                'is_active': True,
                'first_name': spec.get('first_name', ''),
                'last_name': spec.get('last_name', ''),
                'is_staff': spec.get('is_staff', False),
                'is_superuser': spec.get('is_superuser', False),
            },
        )
        user.role = spec['role']
        user.user_status = 'active'
        user.is_active = True
        user.first_name = spec.get('first_name', user.first_name or '')
        user.last_name = spec.get('last_name', user.last_name or '')
        if spec.get('is_staff'):
            user.is_staff = True
        if spec.get('is_superuser'):
            user.is_superuser = True
        if spec.get('national_id'):
            user.national_id = spec['national_id']
        if 'national_id_verified' in spec:
            user.national_id_verified = spec['national_id_verified']
        if created or reset_passwords:
            user.set_password(spec['password'])
        user.save()

        action = 'Created' if created else 'Updated'
        self.stdout.write(self.style.SUCCESS(f'  {action} {spec["role"]}: {email}'))
        return user

    def _ensure_holder_profile(self, user: User):
        HolderIdentity.objects.get_or_create(
            user=user,
            defaults={
                'fayda_sub': f'NID_{user.national_id or "123456789012"}',
                'full_name': f'{user.first_name} {user.last_name}'.strip() or 'Test Holder',
                'dob': timezone.now().date().replace(year=1995),
                'gender': 'M',
                'address': 'Addis Ababa, Ethiopia',
            },
        )
        wallet, _ = Wallet.objects.get_or_create(
            user=user,
            wallet_name='Primary Wallet',
            defaults={'is_active': True},
        )
        DID.objects.get_or_create(
            wallet=wallet,
            did='did:key:z6MkTestHolderDemo000000000001',
            defaults={'method': DID.DID_KEY, 'is_primary': True},
        )
        self.stdout.write(self.style.SUCCESS('  Holder profile: identity + wallet + DID ready'))

    def _ensure_org(self, org_key: str, user: User, admin_user: User) -> Organization:
        fixture = ORG_FIXTURES[org_key]
        org_type = OrganizationType.objects.get(name=fixture['type_name'])
        keypair = KeyGenerationService.generate_ed25519_keypair()
        encrypted_private = encrypt_private_key(keypair.private_key_pem)
        if isinstance(encrypted_private, bytes):
            encrypted_private = encrypted_private.decode('utf-8')

        org, created = Organization.objects.get_or_create(
            organization_did=fixture['organization_did'],
            defaults={
                'name': fixture['name'],
                'organization_type': org_type,
                'public_key': keypair.public_key_pem,
                'private_key_encrypted': encrypted_private,
                'official_email': fixture['official_email'],
                'registration_role': fixture['registration_role'],
                'use_case_description': fixture['use_case'],
                'status': 'submitted',
                'trust_level': 'high' if org_key == 'issuer' else 'medium',
                'is_active': True,
                'is_authorized_representative': True,
                'authorization_timestamp': timezone.now(),
                'legal_agreement_accepted': True,
                'legal_agreement_timestamp': timezone.now(),
                'application_submitted_at': timezone.now(),
                'created_by': admin_user,
                'country': 'Ethiopia',
                'city': 'Addis Ababa',
            },
        )

        role_in_org = 'manager' if org_key == 'issuer' else 'verifier_staff'
        OrganizationMember.objects.get_or_create(
            organization=org,
            user=user,
            defaults={
                'role_in_org': role_in_org,
                'can_act': False,
                'is_active': True,
            },
        )

        action = 'Created' if created else 'Found'
        self.stdout.write(self.style.SUCCESS(f'  {action} org ({org_key}): {org.name}'))
        return org

    def _print_summary(self):
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('Test accounts ready. Log in at http://localhost:5173'))
        self.stdout.write('')
        self.stdout.write('  Portal    Email                      Password')
        self.stdout.write('  --------  -------------------------  ----------')
        self.stdout.write('  Admin     admin@system.com           admin123')
        self.stdout.write('  Holder    holder@example.com         password123')
        self.stdout.write('  Issuer    issuer@university.edu      password123')
        self.stdout.write('  Verifier  verifier@government.gov    password123')
        self.stdout.write('')
        self.stdout.write('  Routes: /admin/dashboard, /holder/dashboard, /issuer/dashboard, /verifier/dashboard')
        self.stdout.write('')
