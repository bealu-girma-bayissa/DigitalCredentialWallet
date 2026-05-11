"""
Management command to seed default organization types.
Usage: python manage.py seed_org_types
"""
from django.core.management.base import BaseCommand
from organizations.models import OrganizationType


DEFAULT_ORG_TYPES = [
    {
        'name': 'University',
        'description': 'Higher education institutions including public and private universities',
    },
    {
        'name': 'Government Agency',
        'description': 'Federal, regional, or local government bodies and ministries',
    },
    {
        'name': 'Hospital / Healthcare',
        'description': 'Hospitals, clinics, and healthcare service providers',
    },
    {
        'name': 'TVET / Training Institute',
        'description': 'Technical and vocational education and training institutions',
    },
    {
        'name': 'Private Company',
        'description': 'Registered private businesses and corporations',
    },
    {
        'name': 'NGO / Non-Profit',
        'description': 'Non-governmental and non-profit organizations',
    },
    {
        'name': 'Financial Institution',
        'description': 'Banks, microfinance institutions, and insurance companies',
    },
    {
        'name': 'Professional Association',
        'description': 'Licensed professional bodies and associations',
    },
    {
        'name': 'School (K-12)',
        'description': 'Primary and secondary education institutions',
    },
    {
        'name': 'Certification Body',
        'description': 'Organizations that issue professional certifications and accreditations',
    },
    {
        'name': 'Other',
        'description': 'Other organization types not listed above',
    },
]


class Command(BaseCommand):
    help = 'Seed default organization types for the registration flow'

    def handle(self, *args, **options):
        created_count = 0
        existing_count = 0

        for org_type_data in DEFAULT_ORG_TYPES:
            obj, created = OrganizationType.objects.get_or_create(
                name=org_type_data['name'],
                defaults={
                    'description': org_type_data['description'],
                    'is_active': True,
                }
            )
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f'  ✓ Created: {obj.name}'))
            else:
                existing_count += 1
                self.stdout.write(f'  - Already exists: {obj.name}')

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f'Done! Created {created_count} new types, {existing_count} already existed.'
        ))
