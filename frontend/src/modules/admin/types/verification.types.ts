// Verification type definitions

export interface VerificationRequest {
  id: string;
  verifier_org_id: string;
  credential_type_id: string;
  required_claims?: string[];
  expires_at: string;
  created_at: string;
}

export interface PresentationCredential {
  id: string;
  credential: string;
  credential_uuid: string;
  credential_type: string;
  disclosed_claims: string[];
}

export interface Presentation {
  id: string;
  wallet?: string;
  wallet_name: string;
  holder_did: string;
  verifier_org?: string;
  verifier_org_name: string;
  verification_request?: string;
  purpose?: string;
  disclosed_claims_snapshot?: string[];
  presentation_jwt: string;
  credentials: PresentationCredential[];
  created_at: string;
}

export interface VerificationResult {
  id: string;
  verification_request?: string;
  presentation?: string;
  presentation_id: string;
  verifier_org?: string;
  verifier_org_name: string;
  status: 'success' | 'failure' | 'processing';
  verified_claims?: Record<string, any>;
  verification_log?: Record<string, any>;
  created_at: string;
}

export interface VerificationResultSummary {
  id: string;
  status: string;
  message: string;
  verified_at: string;
  verifier_org: Record<string, any>;
  credential_type?: string;
  issuer?: string;
  required_claims_only: Record<string, any>;
  checks_passed: Record<string, any>;
  is_valid: boolean;
}

export enum VerificationStatus {
  SUCCESS = 'success',
  FAILURE = 'failure',
  PROCESSING = 'processing',
}
