# Generated migration for issuer branding and signatory model

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import uuid


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('organizations', '0003_organizationdocument_organizationmember_and_more'),
    ]

    operations = [
        # Add issuer branding fields to Organization
        migrations.AddField(
            model_name='organization',
            name='issuer_id',
            field=models.UUIDField(blank=True, editable=False, help_text='Unique issuer ID generated on approval', null=True, unique=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='logo_url',
            field=models.URLField(blank=True, help_text='Issuer logo URL for credentials', null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='seal_url',
            field=models.URLField(blank=True, help_text='Issuer seal/stamp URL for credentials', null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='brand_color',
            field=models.CharField(default='#000000', help_text='Brand color in hex format (e.g., #FF5733)', max_length=7),
        ),
        migrations.AddField(
            model_name='organization',
            name='issuer_status',
            field=models.CharField(choices=[('pending', 'Pending'), ('approved', 'Approved'), ('revoked', 'Revoked')], default='pending', help_text='Issuer approval status', max_length=20),
        ),
        migrations.AddField(
            model_name='organization',
            name='issuer_approval_date',
            field=models.DateTimeField(blank=True, help_text='Date when issuer was approved', null=True),
        ),
        migrations.AddField(
            model_name='organization',
            name='issuer_approved_by',
            field=models.ForeignKey(blank=True, help_text='Admin user who approved the issuer', null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='approved_issuers', to=settings.AUTH_USER_MODEL),
        ),
        
        # Add index for issuer_status
        migrations.AddIndex(
            model_name='organization',
            index=models.Index(fields=['issuer_status'], name='organizations_issuer_status_idx'),
        ),
        
        # Create Signatory model
        migrations.CreateModel(
            name='Signatory',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('name', models.CharField(help_text='Full name of the signatory', max_length=255)),
                ('title', models.CharField(help_text='Title/position of the signatory (e.g., Director, Dean)', max_length=255)),
                ('signature_url', models.URLField(help_text='URL to the signatory signature image')),
                ('is_primary', models.BooleanField(default=False, help_text='Whether this is the primary signatory')),
                ('is_active', models.BooleanField(default=True, help_text='Whether this signatory is active')),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('organization', models.ForeignKey(help_text='Organization this signatory belongs to', on_delete=django.db.models.deletion.CASCADE, related_name='signatories', to='organizations.organization')),
            ],
            options={
                'verbose_name': 'Signatory',
                'verbose_name_plural': 'Signatories',
                'db_table': 'signatories',
                'ordering': ['-is_primary', '-created_at'],
            },
        ),
        
        # Add indexes for Signatory
        migrations.AddIndex(
            model_name='signatory',
            index=models.Index(fields=['organization', 'is_primary'], name='signatories_org_primary_idx'),
        ),
        migrations.AddIndex(
            model_name='signatory',
            index=models.Index(fields=['organization', 'is_active'], name='signatories_org_active_idx'),
        ),
        
        # Add unique constraint for organization + name
        migrations.AlterUniqueTogether(
            name='signatory',
            unique_together={('organization', 'name')},
        ),
    ]
