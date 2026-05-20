/**
 * Issuer Template Management Types
 */

export interface CredentialTemplate {
  id: string;
  name?: string;
  description?: string;
  credential_type_id?: string;
  type_id?: string;
  credential_type: string;
  credential_option: string | null;
  schema_json: Record<string, any>;
  schema_data?: Record<string, any>;
  version: number;
  is_active: boolean;
  organization_id?: string;
  created_at: string;
}

export interface TemplatePreview {
  template_id: string;
  credential_type: string;
  schema: Record<string, any>;
  sample_data: Record<string, any>;
  claims: Array<{
    field_name: string;
    label: string;
    type: string;
    required: boolean;
  }>;
}

export interface BulkUploadValidation {
  valid: boolean;
  headers: string[];
  missing_fields: string[];
  missing_template_fields: string[];
  row_count: number;
}

export interface BulkUploadResult {
  total: number;
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    error: string;
  }>;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
