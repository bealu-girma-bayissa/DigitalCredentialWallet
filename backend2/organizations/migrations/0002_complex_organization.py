"""
Migration to add complex Organization model with OrganizationType.

This migration creates the OrganizationType and updates Organization model
to use ForeignKey instead of CharField for organization_type.
"""

from django.db import migrations, models
import django.db.models.deletion
import uuid


class Migration(migrations.Migration):

    dependencies = [
        ('organizations', '0001_initial'),
    ]

    operations = [
        # Create OrganizationType model
        migrations.CreateModel(
            name='OrganizationType',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('name', models.CharField(max_length=100, unique=True)),
                ('description', models.TextField(blank=True)),
                ('is_active', models.BooleanField(default=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'db_table': 'organization_types',
                'verbose_name': 'Organization Type',
                'verbose_name_plural': 'Organization Types',
                'ordering': ['name'],
            },
        ),
        
        # Add new fields to Organization
        migrations.AddField(
            model_name='organization',
            name='organization_did',
            field=models.CharField(default='', max_length=255, unique=True, db_index=True),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='organization',
            name='public_key',
            field=models.TextField(default=''),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='organization',
            name='private_key_encrypted',
            field=models.TextField(default=''),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='organization',
            name='status',
            field=models.CharField(
                choices=[
                    ('draft', 'Draft'),
                    ('pending', 'Pending Approval'),
                    ('approved', 'Approved'),
                    ('rejected', 'Rejected'),
                    ('suspended', 'Suspended'),
                    ('account_creation', 'Account Creation'),
                    ('org_details', 'Organization Details'),
                    ('use_case', 'Use Case Definition'),
                    ('authorization', 'Authorization Confirmation'),
                    ('submitted', 'Application Submitted'),
                    ('under_review', 'Under Review'),
                    ('verified', 'Verified'),
                    ('legal_agreement', 'Legal Agreement'),
                    ('api_provisioning', 'API Provisioning'),
                    ('testing', 'Testing Phase'),
                    ('sandbox_enabled', 'Sandbox Enabled'),
                    ('production_enabled', 'Production Enabled'),
                ],
                default='pending',
                max_length=30
            ),
        ),
        migrations.AddField(
            model_name='organization',
            name='trust_level',
            field=models.CharField(
                choices=[('low', 'Low'), ('medium', 'Medium'), ('high', 'High')],
                default='low',
                max_length=20
            ),
        ),
        migrations.AddField(
            model_name='organization',
            name='official_email',
            field=models.EmailField(blank=True, max_length=254, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='official_phone',
            field=models.CharField(blank=True, max_length=20, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='country',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='city',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='address',
            field=models.TextField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='website_url',
            field=models.URLField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='registration_number',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='registration_role',
            field=models.CharField(
                blank=True,
                choices=[('issuer', 'Issuer'), ('verifier', 'Verifier')],
                default='issuer',
                max_length=20,
                null=True
            ),
        ),
        migrations.AddField(
            model_name='organization',
            name='verification_type',
            field=models.CharField(
                blank=True,
                choices=[('manual', 'Manual Verification'), ('automated', 'Automated Verification')],
                default='manual',
                max_length=20,
                null=True
            ),
        ),
        
        # Add organization_type_id field (ForeignKey)
        migrations.AddField(
            model_name='organization',
            name='organization_type_id',
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name='organizations',
                to='organizations.organizationtype'
            ),
        ),
    ]
