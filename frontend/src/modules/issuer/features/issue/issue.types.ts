export interface IssueCredentialPayload {
  organization_id?: string;
  credential_type_id?: string;
  request_id?: string;
  holder_national_id?: string;
  holder_id?: string;
  holder_did?: string;
  credential_data: Record<string, any>;
  expires_at?: string;
}

export interface IssueCredentialResponse {
  id: string;
  holder: string;
  credential_type: string;
  issuer_did: string;
  claims: Record<string, any>;
  status: 'valid' | 'revoked' | 'expired';
  issued_at: string;
  expires_at: string;
  format: string;
  credential_payload: string;
}

export interface IssuanceFormData {
  templateId: string;
  holderDid: string;
  claims: Record<string, any>;
  expiresAt?: string;
}
