// Type definitions matching swagger-holder.yaml schemas

// ============================================================================
// User and Authentication Types
// ============================================================================

export interface User {
  id: string;              // UUID format
  email: string;
  full_name: string;
  phone?: string;
  profile_photo?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  roles: string[];
}

export interface LoginResponse {
  user: User;
  tokens: {
    access: string;
    refresh: string;
  };
  roles: string[];
  primary_role: string;
  redirect_to: string;
  organizations: Array<{
    id: string;
    name: string;
    type: string;
    role_in_org: string;
    organization_did?: string;
  }>;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  profile_photo?: string | File;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenRefreshResponse {
  access: string;
}

export interface ForgotPasswordResponse {
  message: string;
  reset_code?: string;
}

// ============================================================================
// Wallet Types
// ============================================================================

export interface Wallet {
  id: string;              // UUID format
  wallet_name: string;
  device_id: string;
  created_at: string;      // ISO 8601 date-time
  primary_did: string;
}

export interface WalletDetail extends Wallet {
  user: {
    id: string;
    email: string;
    full_name: string;
  };
  dids: DIDSummary[];
}

export interface CreateWalletRequest {
  wallet_name: string;
  device_id?: string;
}

// ============================================================================
// DID Types
// ============================================================================

export interface DIDSummary {
  id: string;
  did: string;
  method: 'key' | 'web' | 'ion' | 'ethr';
  is_primary: boolean;
  created_at: string;
  key_count: number;
}

export interface DIDFull extends DIDSummary {
  wallet_id: string;
  wallet_name: string;
  keys: Array<{
    id: string;
    public_key: string;
    algorithm: 'Ed25519' | 'secp256k1' | 'RSA';
    created_at: string;
  }>;
}

// ============================================================================
// Organisation Types
// ============================================================================

export interface OrganizationType {
  id: string;
  name: string;
  description?: string | null;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  organization_type: OrganizationType;
  organization_did: string;
  is_active: boolean;
  created_at: string;
}

// ============================================================================
// Credential Type and Schema Types
// ============================================================================

export interface CredentialType {
  id: string;
  name: string;
  version: number;
  description: string;
  allowed_organization_type: string;
  is_active: boolean;
  created_by: string;
  created_by_email: string;
  created_at: string;
  updated_at: string;
}

export interface CredentialSchema {
  id: string;
  credential_type_id: string;
  credential_type_name: string;
  schema_json: {
    fields: Array<{
      name: string;
      type: string;
      required: boolean;
    }>;
  };
  version: number;
  is_active: boolean;
  created_at: string;
}

export interface CredentialClaim {
  id: string;
  schema_id: string;
  credential_type_id: string;
  credential_type_name: string;
  claim_name: string;
  data_type: 'text' | 'number' | 'date' | 'boolean';
  is_mandatory: boolean;
  description: string;
  created_at: string;
}

// ============================================================================
// Credential Request Types
// ============================================================================

export type CredentialRequestStatus = 'pending' | 'approved' | 'rejected' | 'issued';

export interface CredentialRequest {
  id: string;              // UUID format
  holder: string;          // UUID format
  holder_email: string;
  organization: string;    // UUID format
  organization_name: string;
  credential_type: string; // UUID format
  credential_type_name: string;
  request_data: Record<string, unknown>;
  status: CredentialRequestStatus;
  reviewed_by?: string | null;
  reviewed_by_email?: string | null;
  created_at: string;      // ISO 8601 date-time
  updated_at: string;
}

export interface HolderRequestHistoryItem {
  id: string;
  status: CredentialRequestStatus;
  organization: string;
  organization_name?: string;  // Friendly name for display
  credential_type: string;
  credential_type_name?: string;  // Friendly name for display
  credential_option?: string | null;
  credential_option_name?: string | null;  // Friendly name for display
  identity_claims?: Record<string, unknown>;
  additional_claims?: Record<string, unknown>;
  credential?: string | null;
  created_at: string;
}

export interface CreateCredentialRequestRequest {
  organization_id: string;
  credential_type_id: string;
  credential_option_id?: string;
  submission_method: 'holder' | 'form';
  additional_claims: Record<string, unknown>;
}

// ============================================================================
// Credential Types
// ============================================================================

export type CredentialStatus = 'active' | 'revoked' | 'expired';

export interface CredentialHolder {
  did: string;
  email: string;
  full_name: string;
  phone?: string | null;
}

export interface CredentialClaimAttribute {
  name: string;
  value: unknown;
}

export interface Credential {
  id: string;              // UUID format
  credential_uuid: string; // UUID format
  holder_did: string;
  holder?: CredentialHolder;
  organization: string;    // UUID format
  organization_name: string;
  issued_by_user: string;
  issued_by_email: string;
  credential_type: string; // UUID format
  credential_type_name: string;
  claims?: Record<string, unknown>;
  claim_attributes?: CredentialClaimAttribute[];
  credential_jwt: string;
  /**
   * @deprecated Use `claims` and `claim_attributes` from the latest credential APIs.
   */
  credential_data?: Record<string, unknown>;
  status: CredentialStatus;
  issued_at: string;       // ISO 8601 date-time
  expires_at: string | null;      // ISO 8601 date-time
}

// ============================================================================
// Presentation Types
// ============================================================================

export interface Presentation {
  id: string;              // UUID format
  wallet_id?: string | null;
  holder_did: string;
  verifier_org?: string | null;    // UUID format
  verifier_org_name: string;
  presentation_jwt: string;
  verification_request?: string | null;
  created_at: string;      // ISO 8601 date-time
}

export interface CreatePresentationRequest {
  credential_ids?: string[];
  credential_id?: string;
  verifier_org_id?: string | null; // Optional based on user request "not required organisation"
  verification_request_id?: string | null;
  disclosed_claims?: Record<string, unknown> | string[]; // Selective disclosure
}

// ============================================================================
// Verification Request Types
// ============================================================================

export interface VerificationRequestSummary {
  id: string;
  verifier_org: {
    id: string;
    name: string;
  };
  credential_type: {
    id: string;
    name: string;
  } | null;
  required_claims: string[];
  request_code: string;
  is_fulfilled: boolean;
  created_at: string;
  expires_at: string;
}

export interface VerificationRequestDetail {
  id: string;
  verifier_org_name: string;
  purpose?: string;
  credential_type_name?: string;
  required_claims?: string[];
  disclosed_claims?: string[];
  expires_at: string;
}

export interface HolderGeneratePresentationRequest {
  credential_ids: string[];
  disclosed_claims: string[];
  callback_url?: string;
  expires_in_minutes?: number;
}

export interface HolderGeneratePresentationResponse {
  id: string;
  holder_did: string;
  status: string;
  is_holder_initiated: boolean;
  presentation_jwt?: string;
  created_at: string;
}

export interface HolderVerificationHistoryItem {
  verified_at: string;
  verifier_org: string;
  credentials: string[];
  status: string;
  presentation_id: string;
}

// ============================================================================
// API Error Types
// ============================================================================

export interface ApiErrorResponse {
  detail?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface SuccessMessage {
  message: string;
}
