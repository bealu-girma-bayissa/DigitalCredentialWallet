import { apiGet } from './client';

export type CredentialStatus = 'ACTIVE' | 'REVOKED';

export interface Credential {
  id: string;
  issuer_did: string;
  holder_did: string;
  credential_type: string;
  credential_data: Record<string, unknown>;
  signature: string;
  status: CredentialStatus;
  issued_at: string;
}

export const getHolderCredentials = async (holderDid: string): Promise<Credential[]> => {
  const query = new URLSearchParams({ holder_did: holderDid });
  return apiGet<Credential[]>(`/credentials/holder/?${query.toString()}`);
};
