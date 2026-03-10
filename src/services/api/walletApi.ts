import { apiGet, apiPost } from './client';

export type CredentialStatus = 'ACTIVE' | 'REVOKED';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  full_name: string;
  dob: string;
  wallet_did: string;
  public_key: string;
}

export interface Credential {
  id: string;
  issuer_did: string;
  holder_did: string;
  credential_type: string;
  credential_data: Record<string, unknown>;
  signature: string;
  status: CredentialStatus;
  issued_at: string;
  expires_at?: string;
}

export interface CredentialRequest {
  id?: string;
  holder_did: string;
  issuer_did: string;
  credential_type: string;
  request_data: Record<string, unknown>;
  status?: RequestStatus;
  created_at?: string;
}

export interface VerificationRequest {
  credential_id: string;
  verifier_did: string;
}

export interface VerificationResponse {
  is_valid: boolean;
  reason?: string;
}

// User endpoints
export const registerUser = async (userData: Omit<User, 'id' | 'wallet_did' | 'public_key'>): Promise<User> => {
  return apiPost<User>('/users/register/', userData);
};

// Credential endpoints
export const getHolderCredentials = async (holderDid: string, token?: string): Promise<Credential[]> => {
  const query = new URLSearchParams({ holder_did: holderDid });
  return apiGet<Credential[]>(`/credentials/holder/?${query.toString()}`, token);
};

export const requestCredential = async (request: CredentialRequest, token: string): Promise<CredentialRequest> => {
  return apiPost<CredentialRequest>('/credentials/request/', request, token);
};

export const verifyCredential = async (request: VerificationRequest, token?: string): Promise<VerificationResponse> => {
  return apiPost<VerificationResponse>('/credentials/verify/', request, token);
};
