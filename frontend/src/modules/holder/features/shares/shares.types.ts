/**
 * Shares Feature Types
 */

export interface ShareCredentialRequest {
  credentialIds: string[];
  disclosedClaims?: string[];
  expiresInMinutes?: number;
  callbackUrl?: string;
}

export interface SharePresentationPayload {
  credential_ids: string[];
  disclosed_claims?: string[];
  expires_in_minutes?: number;
}

export interface CredentialShare {
  shareId: string;
  credentialId: string;
  credentialType: string;
  verifierId: string;
  verifierName: string;
  sharedAt: string;
  expiresAt: string;
  purpose?: string;
  status: 'active' | 'expired' | 'revoked';
  fields?: string[];
}

export interface ShareStats {
  totalShares: number;
  activeShares: number;
  expiredShares: number;
  revokedShares: number;
}
