export interface CredentialType {
  id: string;
  name: string;
  source: string;
  version: number;
  description?: string;
  allowed_organization_type: string;
  is_active: boolean;
  format: string;
  schema?: Record<string, unknown>;
  schema_data?: Record<string, unknown>;
  format_display?: string;
  render_metadata?: Record<string, unknown>;
  proof_config?: Record<string, unknown>;
  revocation_config?: Record<string, unknown>;
  created_by?: string;
  issuing_organization?: string;
  options?: CredentialOption[];
  created_at?: string;
  updated_at?: string;
}

export interface CredentialOption {
  id: string;
  name: string;
  code: string;
  display_order: number;
  is_active: boolean;
}

export interface CreateCredentialTypePayload {
  name: string;
  description?: string;
  format?: string;
  version?: number;
  allowed_organization_type?: string;
  schema?: Record<string, unknown>;
}

export interface UpdateCredentialTypePayload {
  name?: string;
  description?: string;
  format?: string;
  version?: number;
  allowed_organization_type?: string;
  render_metadata?: Record<string, unknown>;
  proof_config?: Record<string, unknown>;
  revocation_config?: Record<string, unknown>;
  schema?: Record<string, unknown>;
  credential_option_id?: string;
}

export interface CreateCredentialOptionPayload {
  organization_id: string;
  credential_type_id: string;
  name: string;
  code: string;
  display_order?: number;
}
