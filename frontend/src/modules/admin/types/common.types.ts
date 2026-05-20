// Common/shared type definitions: audit, wallet, DID, pagination, DTOs, dashboard

export interface AuditLog {
  id: string;
  actor: string;
  actor_email: string;
  action_type: string;
  target_table: string;
  target_id: string;
  metadata: Record<string, any>;
  ip_address: string;
  timestamp: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  wallet_name: string;
  device_id: string;
  is_active: boolean;
  created_at: string;
}

export interface DID {
  id: string;
  wallet_id: string;
  did: string;
  method: string;
  is_primary: boolean;
  created_at: string;
}

// ============ Paginated Responses ============

export interface PaginatedResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

// ============ Request/Response DTOs ============

export interface CreateCredentialRequest {
  holder_id: string;
  organization_id: string;
  credential_type_id: string;
  credential_data: Record<string, any>;
  expires_at?: string;
}

export interface RevokeCredentialRequest {
  reason: string;
}

export interface UpdateCredentialRequestStatusRequest {
  status: string;
}

export interface CreateVerificationRequestRequest {
  verifier_org_id: string;
  credential_type_id: string;
  required_claims?: string[];
  expires_in_days?: number;
}

export interface CreatePresentationRequest {
  holder_did: string;
  presentation_jwt: string;
  wallet?: string;
  verifier_org?: string;
  verification_request?: string;
  purpose?: string;
  disclosed_claims_snapshot?: string[];
}

export interface CreateVerificationRequest {
  presentation_id: string;
  verifier_org_id: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface ResetPasswordRequest {
  email: string;
  reset_code: string;
  new_password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

// ============ Dashboard ============

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalHolders: number;
  totalVerifiers: number;
  totalIssuers: number;
  totalAdmins: number;
  totalOrganizations: number;
  recentActivity: AuditLog[];
}
