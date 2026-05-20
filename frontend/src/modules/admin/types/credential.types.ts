// Credential type definitions

export interface CredentialType {
  id: string;
  name: string;
  version: number;
  description: string;
  allowed_organization_type: string;
  is_active: boolean;
  schema: {
    fields: Array<{
      name: string;
      type: string;
      required: boolean;
    }>;
  };
  created_by_email: string;
  created_at: string;
  updated_at: string;
  status?: string;
  total_issued?: number;
  total_issuers?: number;
  issuer_id?: string;
}

export interface Credential {
  id: string;
  credential_uuid: string;
  holder_did: string;
  holder: Record<string, any>;
  organization: string;
  organization_name: string;
  issued_by_user: string;
  issued_by_email: string;
  credential_type: string;
  credential_type_name: string;
  claims: Record<string, any>;
  claim_attributes: Array<Record<string, any>>;
  credential_jwt: string;
  status: 'active' | 'revoked' | 'expired';
  issued_at: string;
  expires_at?: string;
}

export interface CredentialRequest {
  id: string;
  holder: string;
  holder_email: string;
  organization: string;
  organization_name: string;
  credential_type: string;
  credential_type_name: string;
  request_data: Record<string, any>;
  status: 'pending' | 'approved' | 'rejected' | 'issued';
  reviewed_by?: string;
  reviewed_by_email?: string;
  created_at: string;
  updated_at: string;
}

export interface CredentialSchema {
  id: string;
  credential_type_id: string;
  version: number;
  schema: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface CredentialClaim {
  id: string;
  name: string;
  type: string;
  required: boolean;
  description?: string;
}

export interface CredentialOffer {
  id: string;
  credential_type_id: string;
  issuer_organization_id: string;
  offer_data?: Record<string, any>;
  one_time_code: string;
  expires_at: string;
  created_at: string;
}

export enum CredentialStatus {
  ACTIVE = 'active',
  REVOKED = 'revoked',
  EXPIRED = 'expired',
}

export enum CredentialRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  ISSUED = 'issued',
}
