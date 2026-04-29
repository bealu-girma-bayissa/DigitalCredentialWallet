/**
 * Shares Feature Types
 */

export interface ShareCredentialRequest {
  credentialId: string;
  verifierId: string;
  purpose?: string;
  expiresIn?: number;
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
