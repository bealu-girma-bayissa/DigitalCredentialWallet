"""
Template Serializers

Serializers for credential template and template field models.
"""

from rest_framework import serializers
from credentials.models import CredentialTemplate, TemplateField


class TemplateFieldSerializer(serializers.ModelSerializer):
    """Serializer for TemplateField model."""
    
    class Meta:
        model = TemplateField
        fields = [
            'id',
            'field_name',
            'label',
            'field_type',
            'is_required',
            'default_value',
            'dropdown_options',
            'position',
            'order',
        ]
        read_only_fields = ['id']


class CredentialTemplateSerializer(serializers.ModelSerializer):
    """Serializer for CredentialTemplate model."""
    
    fields = TemplateFieldSerializer(many=True, read_only=True)
    
    class Meta:
        model = CredentialTemplate
        fields = [
            'id',
            'name',
            'description',
            'template_type',
            'orientation',
            'font_style',
            'border_style',
            'accent_color',
            'background_image_url',
            'background_preset',
            'title',
            'body_text',
            'logo_position',
            'seal_position',
            'qr_code_position',
            'signature_position',
            'is_active',
            'fields',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate_accent_color(self, value):
        """Validate accent color is valid hex format."""
        if not value.startswith('#') or len(value) != 7:
            raise serializers.ValidationError(
                "Accent color must be in hex format (e.g., #FF5733)"
            )
        return value


class TemplateCreateSerializer(serializers.Serializer):
    """Serializer for creating a template."""
    
    name = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, allow_blank=True)
    template_type = serializers.ChoiceField(
        choices=[
            ('certificate', 'Professional Certificate'),
            ('academic', 'University/Academic'),
            ('award', 'Recognition/Award'),
            ('membership', 'Membership'),
            ('attendance', 'Attendance/Participation'),
            ('custom', 'Custom'),
        ]
    )
    orientation = serializers.ChoiceField(
        choices=[('portrait', 'Portrait'), ('landscape', 'Landscape'), ('card', 'Card Size')],
        default='portrait'
    )
    font_style = serializers.ChoiceField(
        choices=[
            ('default', 'Default'),
            ('serif', 'Serif'),
            ('sans-serif', 'Sans-Serif'),
            ('monospace', 'Monospace'),
        ],
        default='default'
    )
    border_style = serializers.ChoiceField(
        choices=[
            ('none', 'None'),
            ('solid', 'Solid'),
            ('dashed', 'Dashed'),
            ('decorative', 'Decorative'),
        ],
        default='none'
    )
    accent_color = serializers.CharField(max_length=7, default='#000000')
    background_image_url = serializers.URLField(required=False, allow_blank=True)
    background_preset = serializers.CharField(max_length=100, required=False, allow_blank=True)
    title = serializers.CharField(max_length=255)
    body_text = serializers.CharField()
    logo_position = serializers.JSONField(required=False)
    seal_position = serializers.JSONField(required=False)
    qr_code_position = serializers.JSONField(required=False)
    signature_position = serializers.JSONField(required=False)
    
    def validate_accent_color(self, value):
        """Validate accent color is valid hex format."""
        if not value.startswith('#') or len(value) != 7:
            raise serializers.ValidationError(
                "Accent color must be in hex format (e.g., #FF5733)"
            )
        return value


class TemplateUpdateSerializer(serializers.Serializer):
    """Serializer for updating a template."""
    
    name = serializers.CharField(max_length=255, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    orientation = serializers.ChoiceField(
        choices=[('portrait', 'Portrait'), ('landscape', 'Landscape'), ('card', 'Card Size')],
        required=False
    )
    font_style = serializers.ChoiceField(
        choices=[
            ('default', 'Default'),
            ('serif', 'Serif'),
            ('sans-serif', 'Sans-Serif'),
            ('monospace', 'Monospace'),
        ],
        required=False
    )
    border_style = serializers.ChoiceField(
        choices=[
            ('none', 'None'),
            ('solid', 'Solid'),
            ('dashed', 'Dashed'),
            ('decorative', 'Decorative'),
        ],
        required=False
    )
    accent_color = serializers.CharField(max_length=7, required=False)
    background_image_url = serializers.URLField(required=False, allow_blank=True)
    background_preset = serializers.CharField(max_length=100, required=False, allow_blank=True)
    title = serializers.CharField(max_length=255, required=False)
    body_text = serializers.CharField(required=False)
    logo_position = serializers.JSONField(required=False)
    seal_position = serializers.JSONField(required=False)
    qr_code_position = serializers.JSONField(required=False)
    signature_position = serializers.JSONField(required=False)
    
    def validate_accent_color(self, value):
        """Validate accent color is valid hex format."""
        if value and (not value.startswith('#') or len(value) != 7):
            raise serializers.ValidationError(
                "Accent color must be in hex format (e.g., #FF5733)"
            )
        return value


class TemplatePreviewSerializer(serializers.Serializer):
    """Serializer for template preview."""
    
    sample_data = serializers.JSONField()


class TemplateFieldCreateSerializer(serializers.Serializer):
    """Serializer for creating a template field."""
    
    field_name = serializers.CharField(max_length=255)
    label = serializers.CharField(max_length=255)
    field_type = serializers.ChoiceField(
        choices=[('text', 'Text'), ('number', 'Number'), ('date', 'Date'), ('dropdown', 'Dropdown')],
        default='text'
    )
    is_required = serializers.BooleanField(default=False)
    default_value = serializers.CharField(max_length=255, required=False, allow_blank=True)
    dropdown_options = serializers.ListField(child=serializers.CharField(), required=False)
    position = serializers.JSONField(required=False)
    order = serializers.IntegerField(default=0)


class TemplateFieldUpdateSerializer(serializers.Serializer):
    """Serializer for updating a template field."""
    
    label = serializers.CharField(max_length=255, required=False)
    field_type = serializers.ChoiceField(
        choices=[('text', 'Text'), ('number', 'Number'), ('date', 'Date'), ('dropdown', 'Dropdown')],
        required=False
    )
    is_required = serializers.BooleanField(required=False)
    default_value = serializers.CharField(max_length=255, required=False, allow_blank=True)
    dropdown_options = serializers.ListField(child=serializers.CharField(), required=False)
    position = serializers.JSONField(required=False)
    order = serializers.IntegerField(required=False)
