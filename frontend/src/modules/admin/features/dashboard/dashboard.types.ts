/**
 * Admin Dashboard Types
 */

export interface DashboardStats {
  issuers: number;
  credentials: {
    total: number;
    active: number;
    revoked: number;
    expired: number;
    by_issuer: Array<{ organization__name: string; count: number }>;
  };
  verifications: {
    total: number;
    last_week: number;
    by_verifier: Array<{ verifier_org__name: string; count: number }>;
  };
  users: {
    total: number;
    holders: number;
    issuers: number;
    verifiers: number;
    admins: number;
    active: number;
  };
  timestamp: string;
}

export interface IssuerApplication {
  id: string;
  name: string;
  description: string;
  organization_type: string;
  email: string;
  phone: string;
  website: string;
  is_active: boolean;
  accreditation_status: {
    status: string;
    type: string;
    level: number;
    valid_until: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface IssuerDetail extends IssuerApplication {
  accreditation: {
    id: string;
    status: string;
    type: string;
    level: number;
    valid_from: string;
    valid_until: string;
    trust_score: number;
    notes: string;
  } | null;
  credential_count: number;
  active_credential_count: number;
}

export interface CredentialOverview {
  id: string;
  credential_uuid: string;
  issuer_name: string;
  holder_name: string;
  credential_type_id: string;
  status: string;
  issued_at: string;
  expires_at: string | null;
  created_at: string;
}

export interface CredentialStats {
  total: number;
  active: number;
  revoked: number;
  expired: number;
  by_issuer: Array<{ organization__name: string; count: number }>;
}

export interface VerificationLog {
  id: string;
  credential_id: string;
  issuer_name: string;
  verifier_name: string;
  verification_result: string;
  verified_at: string;
  ip_address?: string;
}

export interface VerificationStats {
  total: number;
  last_week: number;
  by_verifier: Array<{ verifier_org__name: string; count: number }>;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  national_id: string;
  phone_number: string;
  role: string;
  is_active: boolean;
  national_id_verified: boolean;
  created_at: string;
  last_sync_at: string | null;
}

export interface UserStats {
  total: number;
  holders: number;
  issuers: number;
  verifiers: number;
  admins: number;
  active: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
