"""
Management command to clean up incomplete registrations.

This command removes or marks as abandoned registrations that:
- Are in 'draft' status (incomplete)
- Are older than the specified number of days
- Haven't been updated in the specified time

Usage:
    python manage.py cleanup_incomplete_registrations [--days 7] [--delete]

    --days N: Clean up registrations older than N days (default: 7)
    --delete: Actually delete the organizations (default: marks as abandoned)
"""

from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.db import transaction

from organizations.models import Organization, RegistrationAuditLog


class Command(BaseCommand):
    help = 'Clean up incomplete (draft) registrations older than specified days'

    def add_arguments(self, parser):
        parser.add_argument(
            '--days',
            type=int,
            default=7,
            help='Number of days to keep draft registrations (default: 7)',
        )
        parser.add_argument(
            '--delete',
            action='store_true',
            help='Actually delete the organizations (default: just marks as abandoned)',
        )
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be deleted without actually deleting',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        days = options['days']
        should_delete = options['delete']
        dry_run = options['dry_run']

        cutoff_date = timezone.now() - timedelta(days=days)

        # Find incomplete registrations
        incomplete_orgs = Organization.objects.filter(
            status='draft',
            created_at__lt=cutoff_date
        )

        count = incomplete_orgs.count()

        if count == 0:
            self.stdout.write(
                self.style.SUCCESS(
                    f'No incomplete registrations older than {days} days found.'
                )
            )
            return

        self.stdout.write(
            self.style.WARNING(
                f'Found {count} incomplete registrations older than {days} days:'
            )
        )

        for org in incomplete_orgs:
            self.stdout.write(
                f'  - {org.name} (ID: {org.id}, Created: {org.created_at.date()})'
            )
            if org.created_by:
                self.stdout.write(f'    Owner: {org.created_by.email}')

        if dry_run:
            self.stdout.write(
                self.style.WARNING(
                    '\n[DRY RUN] No changes made. Re-run without --dry-run to apply.'
                )
            )
            return

        if should_delete:
            if not self._confirm_delete(count):
                self.stdout.write(
                    self.style.WARNING('Cleanup cancelled.')
                )
                return

            # Delete registrations
            deleted_count, _ = incomplete_orgs.delete()

            self.stdout.write(
                self.style.SUCCESS(
                    f'\n✓ Successfully deleted {deleted_count} incomplete registrations'
                )
            )

            # Log cleanup action
            RegistrationAuditLog.objects.create(
                action='cleanup',
                description=f'Cleanup: Deleted {deleted_count} incomplete registrations older than {days} days',
            )
        else:
            # Just mark as abandoned
            abandoned_count = incomplete_orgs.update(status='abandoned')

            self.stdout.write(
                self.style.SUCCESS(
                    f'\n✓ Marked {abandoned_count} registrations as abandoned'
                )
            )

            # Log cleanup action
            RegistrationAuditLog.objects.create(
                action='cleanup',
                description=f'Cleanup: Marked {abandoned_count} registrations as abandoned (older than {days} days)',
            )

    def _confirm_delete(self, count):
        """Ask user to confirm deletion"""
        self.stdout.write(
            self.style.ERROR(
                f'\nWARNING: You are about to delete {count} registrations!'
            )
        )
        response = input('\nType "yes" to confirm deletion: ')
        return response.lower() == 'yes'
