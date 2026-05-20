export interface Credential {
  id: string;
  credential_uuid: string;
  holder_did: string;
  issuer_did?: string;
  organization: string | number;
  issued_by_user?: string;
  credential_type: string | number;
  schema_version?: number;
  render_metadata?: Record<string, unknown>;
  claims?: Record<string, unknown>;
  credential_jwt?: string;
  status: 'active' | 'revoked' | 'expired';
  issued_at: string;
  expires_at?: string;
  revoked_at?: string;
  revocation_reason?: string;
}

export interface CredentialFilters {
  status?: 'active' | 'revoked' | 'expired';
  credential_type?: string;
  search?: string;
}

export interface IssueCredentialPayload {
  holder_id?: string;
  holder_national_id?: string;
  holder_did?: string;
  organization_id?: string;
  organization_name?: string;
  organization_type?: string;
  credential_type_id?: string;
  credential_type_name?: string;
  specific_type?: string;
  request_id?: string;
  credential_data?: Record<string, unknown>;
  expires_at?: string;
}

export interface RevokeCredentialPayload {
  reason: string;
}
