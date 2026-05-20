/**
 * Dashboard Feature Types
 */

export interface DashboardStats {
  totalCredentials: number;
  activeCredentials: number;
  expiredCredentials: number;
  revokedCredentials: number;
  pendingVerifications: number;
  recentVerifications: number;
  totalShares?: number;
}

export interface RecentActivity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'credential' | 'verification' | 'share';
  metadata?: {
    credentialType?: string;
    [key: string]: unknown;
  };
}

export interface CredentialSummary {
  total: number;
  active: number;
  expired: number;
  revoked: number;
  suspended: number;
}

export interface VerificationSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface ExpiringCredential {
  id: string;
  type: string;
  issuer: string;
  expiresAt: string;
  daysUntilExpiry: number;
}

export interface TrustedEntity {
  id: string;
  name: string;
  logo?: string;
  type: 'issuer' | 'verifier';
  trustLevel: 'high' | 'medium' | 'low';
}
