export interface IssueCredentialPayload {
  organization_id?: string;
  credential_type_id?: string;
  request_id?: string;
  holder_national_id?: string;
  holder_id?: string;
  holder_did?: string;
  credential_data: Record<string, any>;
  expires_at?: string;
  template_id?: string;
}

export interface IssueCredentialResponse {
  credential_id?: string;
  id?: string;
  status?: string;
  holder?: {
    id: string;
    email?: string;
    national_id?: string;
    full_name?: string;
  };
  rendered_svg?: string;
}

export interface IssuanceFormData {
  templateId: string;
  holderDid: string;
  claims: Record<string, any>;
  expiresAt?: string;
}
