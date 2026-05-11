# Generated migration for credential templates

from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import uuid


class Migration(migrations.Migration):

    dependencies = [
        ('organizations', '0004_add_issuer_branding_and_signatory'),
        ('credentials', '0010_rename_credentials_share_token_idx_credentials_share_t_79238d_idx'),
    ]

    operations = [
        # Create CredentialTemplate model
        migrations.CreateModel(
            name='CredentialTemplate',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('name', models.CharField(help_text='Template name (e.g., "University Degree Certificate")', max_length=255)),
                ('description', models.TextField(blank=True, help_text='Template description')),
                ('template_type', models.CharField(choices=[('certificate', 'Professional Certificate'), ('academic', 'University/Academic'), ('award', 'Recognition/Award'), ('membership', 'Membership'), ('attendance', 'Attendance/Participation'), ('custom', 'Custom')], default='custom', help_text='Type of credential template', max_length=20)),
                ('orientation', models.CharField(choices=[('portrait', 'Portrait'), ('landscape', 'Landscape'), ('card', 'Card Size')], default='portrait', help_text='Template orientation', max_length=20)),
                ('background_image_url', models.URLField(blank=True, help_text='URL to custom background image', null=True)),
                ('background_preset', models.CharField(blank=True, help_text='Preset background design name', max_length=100, null=True)),
                ('font_style', models.CharField(choices=[('default', 'Default'), ('serif', 'Serif'), ('sans-serif', 'Sans-Serif'), ('monospace', 'Monospace')], default='default', help_text='Font style for template', max_length=20)),
                ('border_style', models.CharField(choices=[('none', 'None'), ('solid', 'Solid'), ('dashed', 'Dashed'), ('decorative', 'Decorative')], default='none', help_text='Border style for template', max_length=20)),
                ('accent_color', models.CharField(default='#000000', help_text='Accent color in hex format', max_length=7)),
                ('title', models.CharField(help_text='Credential title (e.g., "Certificate of Completion")', max_length=255)),
                ('body_text', models.TextField(help_text='Body text with {{variables}} support')),
                ('logo_position', models.JSONField(blank=True, default=dict, help_text='Logo position: {x, y, width, height}')),
                ('seal_position', models.JSONField(blank=True, default=dict, help_text='Seal position: {x, y, width, height}')),
                ('qr_code_position', models.JSONField(blank=True, default=dict, help_text='QR code position: {x, y, width, height}')),
                ('signature_position', models.JSONField(blank=True, default=dict, help_text='Signature position: {x, y, width, height}')),
                ('is_active', models.BooleanField(default=True, help_text='Whether template is active')),
                ('created_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('organization', models.ForeignKey(help_text='Organization that owns this template', on_delete=django.db.models.deletion.CASCADE, related_name='credential_templates', to='organizations.organization')),
            ],
            options={
                'verbose_name': 'Credential Template',
                'verbose_name_plural': 'Credential Templates',
                'db_table': 'credential_templates',
                'ordering': ['-created_at'],
            },
        ),
        
        # Create TemplateField model
        migrations.CreateModel(
            name='TemplateField',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('field_name', models.CharField(help_text='Machine-readable field name', max_length=255)),
                ('label', models.CharField(help_text='User-friendly field label', max_length=255)),
                ('field_type', models.CharField(choices=[('text', 'Text'), ('number', 'Number'), ('date', 'Date'), ('dropdown', 'Dropdown')], default='text', help_text='Field data type', max_length=20)),
                ('is_required', models.BooleanField(default=False, help_text='Whether field is required')),
                ('default_value', models.CharField(blank=True, help_text='Default value for field', max_length=255, null=True)),
                ('dropdown_options', models.JSONField(blank=True, help_text='Options for dropdown field: ["option1", "option2"]', null=True)),
                ('position', models.JSONField(blank=True, default=dict, help_text='Field position: {x, y, width, height}')),
                ('order', models.PositiveIntegerField(default=0, help_text='Display order of field')),
                ('template', models.ForeignKey(help_text='Template this field belongs to', on_delete=django.db.models.deletion.CASCADE, related_name='fields', to='credentials.credentialtemplate')),
            ],
            options={
                'verbose_name': 'Template Field',
                'verbose_name_plural': 'Template Fields',
                'db_table': 'template_fields',
                'ordering': ['order', 'field_name'],
            },
        ),
        
        # Add indexes
        migrations.AddIndex(
            model_name='credentialtemplate',
            index=models.Index(fields=['organization', 'is_active'], name='credential_templates_org_active_idx'),
        ),
        migrations.AddIndex(
            model_name='credentialtemplate',
            index=models.Index(fields=['template_type'], name='credential_templates_type_idx'),
        ),
        migrations.AddIndex(
            model_name='templatefield',
            index=models.Index(fields=['template', 'order'], name='template_fields_template_order_idx'),
        ),
        
        # Add unique constraints
        migrations.AlterUniqueTogether(
            name='templatefield',
            unique_together={('template', 'field_name')},
        ),
    ]
