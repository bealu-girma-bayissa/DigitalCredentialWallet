# Generated migration for verifier models

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import uuid


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('credentials', '0012_add_credential_verification'),
        ('verification', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='VerifierProfile',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('organization_name', models.CharField(max_length=255)),
                ('verifier_type', models.CharField(choices=[('employer', 'Employer'), ('institution', 'Institution'), ('auditor', 'Auditor'), ('government', 'Government'), ('other', 'Other')], default='other', max_length=50)),
                ('purpose', models.TextField()),
                ('contact_email', models.EmailField(max_length=254)),
                ('contact_phone', models.CharField(blank=True, max_length=20, null=True)),
                ('total_verifications', models.PositiveIntegerField(default=0)),
                ('is_active', models.BooleanField(default=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='verifier_profile', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'verbose_name': 'Verifier Profile',
                'verbose_name_plural': 'Verifier Profiles',
                'db_table': 'verifier_profiles',
            },
        ),
        migrations.CreateModel(
            name='VerificationRevocationReason',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('reason', models.TextField()),
                ('revoked_at', models.DateTimeField(auto_now_add=True)),
                ('credential', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='revocation_reason', to='credentials.credential')),
                ('revoked_by', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='revoked_credentials', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'verbose_name': 'Verification Revocation Reason',
                'verbose_name_plural': 'Verification Revocation Reasons',
                'db_table': 'verification_revocation_reasons',
            },
        ),
        migrations.CreateModel(
            name='VerificationHistory',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('verified_at', models.DateTimeField(auto_now_add=True)),
                ('verification_method', models.CharField(choices=[('url', 'Verification URL'), ('qr', 'QR Code Scan'), ('api', 'API Call')], default='url', max_length=50)),
                ('result', models.CharField(choices=[('valid', 'Valid'), ('revoked', 'Revoked'), ('expired', 'Expired'), ('not_found', 'Not Found'), ('invalid', 'Invalid')], default='valid', max_length=50)),
                ('credential_title', models.CharField(max_length=255)),
                ('issuer_name', models.CharField(max_length=255)),
                ('issuer_logo_url', models.URLField(blank=True, null=True)),
                ('holder_name', models.CharField(max_length=255)),
                ('credential_status', models.CharField(choices=[('active', 'Active'), ('revoked', 'Revoked'), ('expired', 'Expired'), ('suspended', 'Suspended')], default='active', max_length=50)),
                ('credential_issued_at', models.DateTimeField()),
                ('credential_expires_at', models.DateTimeField(blank=True, null=True)),
                ('credential', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='verifier_history', to='credentials.credential')),
                ('verifier', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='verification_history', to='verification.verifierprofile')),
            ],
            options={
                'verbose_name': 'Verification History',
                'verbose_name_plural': 'Verification History',
                'db_table': 'verification_history',
                'ordering': ['-verified_at'],
            },
        ),
        migrations.AddIndex(
            model_name='verificationhistory',
            index=models.Index(fields=['verifier', 'verified_at'], name='verification_verifier_verified_idx'),
        ),
        migrations.AddIndex(
            model_name='verificationhistory',
            index=models.Index(fields=['verifier', 'result'], name='verification_verifier_result_idx'),
        ),
        migrations.AddIndex(
            model_name='verificationhistory',
            index=models.Index(fields=['verifier', 'issuer_name'], name='verification_verifier_issuer_idx'),
        ),
    ]
