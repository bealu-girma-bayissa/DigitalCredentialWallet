/**
 * Trust Registry Types
 * 
 * Matches backend trust_registry serializers exactly:
 * 
 * IssuerAccreditationSerializer fields:
 *   id, organization, organization_name, issuer_did, status, accreditation_type,
 *   accreditation_level, trust_score, issued_at, valid_from, valid_until,
 *   is_valid, is_expired, accreditation_metadata, accreditation_notes, created_at, updated_at
 * 
 * CredentialTypeAuthorizationSerializer fields:
 *   id, issuer_accreditation, issuer_name, credential_type, credential_type_name,
 *   status, valid_from, valid_until, is_valid, can_issue, max_issuances_per_month,
 *   issuances_this_month, total_issuances, authorization_metadata,
 *   authorization_notes, created_at, updated_at
 * 
 * VerifierAuthorizationSerializer fields:
 *   id, organization, organization_name, verifier_did, status, verification_scope,
 *   issued_at, valid_from, valid_until, is_valid, can_verify,
 *   max_verifications_per_day, verifications_today, total_verifications,
 *   authorization_metadata, authorization_notes, created_at, updated_at
 */

export interface IssuerAccreditation {
  id: string;
  organization: string;
  organization_name: string;
  issuer_did: string;
  status: 'pending' | 'approved' | 'suspended' | 'revoked' | 'expired';
  accreditation_type: 'full' | 'limited' | 'provisional';
  accreditation_level: number;
  trust_score: number;
  issued_at: string;
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  is_expired: boolean;
  accreditation_metadata: Record<string, any>;
  accreditation_notes: string;
  created_at: string;
  updated_at: string;
}

export interface CreateIssuerAccreditationPayload {
  organization_id: string;
  issuer_did: string;
  valid_until: string;
  accreditation_type?: 'full' | 'limited' | 'provisional';
  accreditation_level?: number;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface CredentialTypeAuthorization {
  id: string;
  issuer_accreditation: string;
  issuer_name: string;
  credential_type: string;
  credential_type_name: string;
  status: 'pending' | 'approved' | 'suspended' | 'revoked';
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  can_issue: boolean;
  max_issuances_per_month: number | null;
  issuances_this_month: number;
  total_issuances: number;
  authorization_metadata: Record<string, any>;
  authorization_notes: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCredentialTypeAuthorizationPayload {
  issuer_accreditation_id: string;
  credential_type_id: string;
  valid_until: string;
  max_issuances_per_month?: number | null;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface VerifierAuthorization {
  id: string;
  organization: string;
  organization_name: string;
  verifier_did: string;
  status: 'pending' | 'approved' | 'suspended' | 'revoked';
  verification_scope: 'all' | 'limited' | 'specific';
  issued_at: string;
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  can_verify: boolean;
  max_verifications_per_day: number | null;
  verifications_today: number;
  total_verifications: number;
  authorization_metadata: Record<string, any>;
  authorization_notes: string;
  created_at: string;
  updated_at: string;
}

export interface CreateVerifierAuthorizationPayload {
  organization_id: string;
  verifier_did: string;
  valid_until: string;
  verification_scope?: 'all' | 'limited' | 'specific';
  max_verifications_per_day?: number | null;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface AccreditationAuditLog {
  id: string;
  issuer_accreditation: string | null;
  verifier_authorization: string | null;
  action: 'created' | 'approved' | 'suspended' | 'revoked' | 'updated' | 'renewed' | 'cred_type_added' | 'cred_type_removed';
  description: string;
  old_values: Record<string, any>;
  new_values: Record<string, any>;
  performed_by: string | null;
  performed_by_email: string;
  ip_address: string | null;
  created_at: string;
}

export interface TrustRegistryStatus {
  issuer_did: string;
  is_accredited: boolean;
  accreditation_status: string | null;
  trust_score: number;
  accreditation_level: number | null;
  valid_until: string | null;
  authorized_credential_types: {
    id: string;
    name: string;
    can_issue: boolean;
  }[];
}

export interface VerifierStatus {
  verifier_did: string;
  is_authorized: boolean;
  authorization_status: string | null;
  verification_scope: string | null;
  valid_until: string | null;
  verifications_today: number | null;
  max_verifications_per_day: number | null;
}

// Keep legacy aliases for backward compatibility in pages
export type Accreditation = IssuerAccreditation;
export type Authorization = CredentialTypeAuthorization;