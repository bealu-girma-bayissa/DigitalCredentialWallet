// Type definitions matching swagger-holder.yaml schemas

// ============================================================================
// User and Authentication Types
// ============================================================================

export interface User {
  id: string;              // UUID format
  email: string;
  full_name: string;
  phone?: string;
  roles: string[];
}

export interface LoginResponse {
  user: User;
  tokens: {
    access: string;
    refresh: string;
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// ============================================================================
// Wallet Types
// ============================================================================

export interface Wallet {
  id: string;              // UUID format
  wallet_name: string;
  device_id: string;
  is_active: boolean;
  created_at: string;      // ISO 8601 date-time
}

export interface CreateWalletRequest {
  wallet_name: string;
  device_id: string;
}

// ============================================================================
// DID Types
// ============================================================================

export interface DID {
  id: string;              // UUID format
  did: string;
  method: string;
  is_primary: boolean;
  wallet_id: string;       // UUID format
  wallet_name: string;
  created_at: string;      // ISO 8601 date-time
}

// ============================================================================
// Credential Request Types
// ============================================================================

export type CredentialRequestStatus = 'pending' | 'approved' | 'rejected' | 'issued';

export interface CredentialRequest {
  id: string;              // UUID format
  holder: string;          // UUID format
  organization: string;    // UUID format
  organization_name: string;
  credential_type: string; // UUID format
  credential_type_name: string;
  request_data: Record<string, unknown>;
  status: CredentialRequestStatus;
  created_at: string;      // ISO 8601 date-time
}

export interface CreateCredentialRequestRequest {
  organization_id: string;
  credential_type_id: string;
  request_data: Record<string, unknown>;
}

// ============================================================================
// Credential Types
// ============================================================================

export type CredentialStatus = 'active' | 'revoked' | 'expired';

export interface Credential {
  id: string;              // UUID format
  credential_uuid: string; // UUID format
  holder_did: string;
  organization: string;    // UUID format
  organization_name: string;
  credential_type: string; // UUID format
  credential_type_name: string;
  credential_jwt: string;
  status: CredentialStatus;
  issued_at: string;       // ISO 8601 date-time
  expires_at: string;      // ISO 8601 date-time
}

// ============================================================================
// Presentation Types
// ============================================================================

export interface Presentation {
  id: string;              // UUID format
  wallet: string;          // UUID format
  holder_did: string;
  verifier_org: string;    // UUID format
  verifier_org_name: string;
  presentation_jwt: string;
  created_at: string;      // ISO 8601 date-time
}

export interface CreatePresentationRequest {
  credential_ids: string[];
  verifier_org_id: string;
  verification_request_id?: string;
}

// ============================================================================
// API Error Types
// ============================================================================

export interface ApiErrorResponse {
  detail?: string;
  errors?: Record<string, string[]>;
}
