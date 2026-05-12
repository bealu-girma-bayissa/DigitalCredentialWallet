/**
 * Trust Registry Types
 */

export interface Accreditation {
  id: string;
  name: string;
  organization: string;
  organization_id: string;
  credential_type: string;
  credential_type_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  valid_from: string;
  valid_to: string;
  created_at: string;
  updated_at: string;
  approved_by?: string;
  rejection_reason?: string;
}

export interface Authorization {
  id: string;
  credential_type: string;
  credential_type_id: string;
  issuer: string;
  issuer_id: string;
  verifier: string;
  verifier_id: string;
  status: 'active' | 'inactive' | 'revoked';
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface AccreditationFormData {
  name: string;
  organization_id: string;
  credential_type_id: string;
  valid_from: string;
  valid_to: string;
}

export interface AuthorizationFormData {
  credential_type_id: string;
  issuer_id: string;
  verifier_id: string;
}