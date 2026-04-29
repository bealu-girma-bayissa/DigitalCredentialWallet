export interface Template {
  id: string;
  organization_id: string;
  credential_type_id: string;
  type_id: string;
  option_id: string;
  name: string;
  description?: string;
  allowed_organization_type: string;
  version: string;
  schema_data: {
    type: string;
    properties: Record<string, { type: string }>;
    required: string[];
  };
  svg_template: string;
  qr_config: {
    type: string;
    value: string;
  };
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTemplatePayload {
  organization_id: string;
  credential_type_id: string;
  name: string;
  description?: string;
  version: string;
  schema: {
    type: string;
    properties: Record<string, { type: string; description?: string }>;
    required: string[];
  };
}

export interface TemplateFilters {
  organization_id?: string;
  type_id?: string;
  option_id?: string;
  is_active?: boolean;
}
