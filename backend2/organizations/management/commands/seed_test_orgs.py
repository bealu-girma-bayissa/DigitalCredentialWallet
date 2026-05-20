"""
Management command to seed test organizations with various statuses.
This creates organizations in 'approved', 'submitted', 'under_review', 
'rejected', and 'suspended' statuses for frontend testing.

Usage: python manage.py seed_test_orgs
Prerequisite: Run 'python manage.py seed_org_types' first
"""
import uuid
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.contrib.auth import get_user_model
from organizations.models import Organization, OrganizationType, OrganizationMember

User = get_user_model()

TEST_ORGANIZATIONS = [
    # Approved organizations
    {
        'name': 'Addis Ababa University',
        'type_name': 'University',
        'status': 'approved',
        'trust_level': 'high',
        'email': 'info@aau.edu.et',
        'phone': '+251-111-234567',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'issuer',
        'use_case': 'Issue academic degree credentials and transcripts',
    },
    {
        'name': 'Ministry of Education',
        'type_name': 'Government Agency',
        'status': 'approved',
        'trust_level': 'high',
        'email': 'contact@moe.gov.et',
        'phone': '+251-111-345678',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'issuer',
        'use_case': 'Issue national education certificates and qualifications',
    },
    {
        'name': 'Commercial Bank of Ethiopia',
        'type_name': 'Financial Institution',
        'status': 'approved',
        'trust_level': 'medium',
        'email': 'support@cbe.com.et',
        'phone': '+251-111-456789',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'verifier',
        'use_case': 'Verify customer credentials and financial documents',
    },
    {
        'name': 'Ethio-Telecom',
        'type_name': 'Private Company',
        'status': 'approved',
        'trust_level': 'medium',
        'email': 'info@ethiotelecom.et',
        'phone': '+251-111-567890',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'verifier',
        'use_case': 'Verify subscriber identity and service credentials',
    },
    {
        'name': 'Black Lion Hospital',
        'type_name': 'Hospital / Healthcare',
        'status': 'approved',
        'trust_level': 'high',
        'email': 'admin@blacklion.gov.et',
        'phone': '+251-111-678901',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'issuer',
        'use_case': 'Issue medical records, vaccination certificates',
    },
    # Pending/submitted organizations
    {
        'name': 'Bahir Dar University',
        'type_name': 'University',
        'status': 'submitted',
        'trust_level': 'low',
        'email': 'registrar@bdu.edu.et',
        'phone': '+251-581-123456',
        'country': 'Ethiopia',
        'city': 'Bahir Dar',
        'role': 'issuer',
        'use_case': 'Issue academic certificates and transcripts',
    },
    {
        'name': 'Mekelle University',
        'type_name': 'University',
        'status': 'submitted',
        'trust_level': 'low',
        'email': 'info@mu.edu.et',
        'phone': '+251-344-234567',
        'country': 'Ethiopia',
        'city': 'Mekelle',
        'role': 'issuer',
        'use_case': 'Digital credential issuance for graduates',
    },
    {
        'name': 'National Bank of Ethiopia',
        'type_name': 'Financial Institution',
        'status': 'under_review',
        'trust_level': 'low',
        'email': 'compliance@nbe.gov.et',
        'phone': '+251-111-789012',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'verifier',
        'use_case': 'Verify financial credentials and regulatory compliance',
    },
    {
        'name': 'Ethiopian Airlines',
        'type_name': 'Private Company',
        'status': 'under_review',
        'trust_level': 'low',
        'email': 'partners@ethiopianairlines.com',
        'phone': '+251-111-890123',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'issuer',
        'use_case': 'Issue employee credentials and training certificates',
    },
    # Rejected organizations
    {
        'name': 'Fraudulent Credentials Inc.',
        'type_name': 'Other',
        'status': 'rejected',
        'trust_level': 'low',
        'email': 'fake@fraudulent.com',
        'phone': '+251-911-000001',
        'country': 'Ethiopia',
        'city': 'Addis Ababa',
        'role': 'issuer',
        'use_case': 'Attempted to issue unverified credentials',
        'rejection_reason': 'Failed business verification check. Submitted documents appear to be forged.',
    },
    {
        'name': 'Unlicensed Verification Services',
        'type_name': 'Private Company',
        'status': 'rejected',
        'trust_level': 'low',
        'email': 'info@unverified.com',
        'phone': '+251-911-000002',
        'country': 'Ethiopia',
        'city': 'Dire Dawa',
        'role': 'verifier',
        'use_case': 'No valid business license provided',
        'rejection_reason': 'Organization does not hold required regulatory licenses for credential verification.',
    },
    # Suspended organizations
    {
        'name': 'Jimma University',
        'type_name': 'University',
        'status': 'suspended',
        'trust_level': 'medium',
        'email': 'it@ju.edu.et',
        'phone': '+251-471-123456',
        'country': 'Ethiopia',
        'city': 'Jimma',
        'role': 'issuer',
        'use_case': 'Suspended due to security audit findings',
    },
    {
        'name': 'Hawassa University',
        'type_name': 'University',
        'status': 'suspended',
        'trust_level': 'low',
        'email': 'admin@hu.edu.et',
        'phone': '+251-462-234567',
        'country': 'Ethiopia',
        'city': 'Hawassa',
        'role': 'issuer',
        'use_case': 'Temporary suspension pending policy review',
    },
]


class Command(BaseCommand):
    help = 'Seed test organizations with all statuses for frontend testing'

    def handle(self, *args, **options):
        # Check if org types exist
        existing_types = {t.name: t for t in OrganizationType.objects.all()}
        if not existing_types:
            self.stdout.write(self.style.ERROR(
                'No organization types found! Run "python manage.py seed_org_types" first.'
            ))
            return

        # Get or create a test admin user
        admin_user, created = User.objects.get_or_create(
            email='admin@test.gov.et',
            defaults={
                'username': 'testadmin',
                'is_staff': True,
                'is_superuser': True,
                'user_status': 'active',
            }
        )
        if created:
            admin_user.set_password('Admin@123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS('  ✓ Created test admin: admin@test.gov.et / Admin@123'))

        created_count = 0
        skipped_count = 0

        for org_data in TEST_ORGANIZATIONS:
            org_type = existing_types.get(org_data['type_name'])
            if not org_type:
                self.stdout.write(self.style.WARNING(f"  ⚠ Type '{org_data['type_name']}' not found, skipping {org_data['name']}"))
                skipped_count += 1
                continue

            # Check if already exists by email
            if Organization.objects.filter(official_email=org_data['email']).exists():
                self.stdout.write(f"  - Already exists: {org_data['name']}")
                skipped_count += 1
                continue

            # Create a dedicated user for this org
            org_username = org_data['name'].lower().replace(' ', '_').replace('/', '_')[:20]
            org_email = org_data['email']
            org_user, user_created = User.objects.get_or_create(
                email=org_email,
                defaults={
                    'username': org_username,
                    'is_staff': False,
                    'user_status': 'active',
                }
            )
            if user_created:
                org_user.set_password('Test@123')
                org_user.save()

            # Create the organization
            org = Organization(
                name=org_data['name'],
                organization_type=org_type,
                status=org_data['status'],
                trust_level=org_data['trust_level'],
                official_email=org_data['email'],
                official_phone=org_data['phone'],
                country=org_data['country'],
                city=org_data['city'],
                registration_role=org_data['role'],
                use_case_description=org_data.get('use_case', ''),
                is_active=(org_data['status'] == 'approved' or org_data['status'] == 'submitted' or org_data['status'] == 'under_review'),
                created_by=admin_user,
                organization_did=f'did:key:zTest{uuid.uuid4().hex[:24]}',
                public_key=f'-----BEGIN PUBLIC KEY-----\nMOCK_PUBLIC_KEY_{uuid.uuid4().hex}\n-----END PUBLIC KEY-----',
                private_key_encrypted=f'ENCRYPTED:{uuid.uuid4().hex * 4}',
                application_submitted_at=timezone.now() - timedelta(days=7),
            )

            # Set status-specific fields
            if org_data['status'] == 'approved':
                org.application_reviewed_at = timezone.now() - timedelta(days=1)
                org.reviewed_by = admin_user
                org.api_client_id = f'client_{uuid.uuid4().hex[:16]}'
                org.api_client_secret = uuid.uuid4().hex * 4
                org.sandbox_enabled = True
                org.legal_agreement_accepted = True
                org.legal_agreement_timestamp = timezone.now() - timedelta(days=2)
                org.is_authorized_representative = True
                org.authorization_timestamp = timezone.now() - timedelta(days=2)
            elif org_data['status'] == 'rejected':
                org.rejection_reason = org_data.get('rejection_reason', 'Rejected')
                org.rejected_at = timezone.now() - timedelta(hours=12)
                org.application_reviewed_at = timezone.now() - timedelta(hours=12)
                org.reviewed_by = admin_user
            elif org_data['status'] == 'suspended':
                org.application_reviewed_at = timezone.now() - timedelta(days=30)
                org.reviewed_by = admin_user
                org.api_client_id = f'client_{uuid.uuid4().hex[:16]}'
                org.sandbox_enabled = True

            org.save()

            # Add the user as a member
            OrganizationMember.objects.get_or_create(
                organization=org,
                user=org_user,
                defaults={
                    'role_in_org': 'manager' if org_data['role'] == 'issuer' else 'verifier_staff',
                    'can_act': org_data['status'] == 'approved',
                    'is_active': True,
                }
            )

            created_count += 1
            self.stdout.write(self.style.SUCCESS(f'  ✓ Created {org_data["status"]}: {org_data["name"]}'))

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f'Done! Created {created_count} new test organizations, {skipped_count} skipped.'
        ))
        self.stdout.write('')
        self.stdout.write(self.style.WARNING(
            'Run "python manage.py runserver" and log in to the frontend admin panel '
            'as admin@test.gov.et / Admin@123 to view test data.'
        ))