export interface Organization {
  id: string;
  name: string;
  organization_did?: string;
  public_key?: string;
  private_key_encrypted?: string;
  is_active: boolean;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'suspended' | 'account_creation' | 'org_details' | 'use_case' | 'authorization' | 'submitted' | 'under_review' | 'verified' | 'legal_agreement' | 'api_provisioning' | 'testing' | 'sandbox_enabled' | 'production_enabled';
  trust_level?: 'low' | 'medium' | 'high';
  official_email?: string;
  official_phone?: string;
  country?: string;
  city?: string;
  address?: string;
  application_submitted_at?: string | null;
  application_reviewed_at?: string | null;
  rejection_reason?: string | null;
  reviewed_by?: string | null;
  organization_type?: string;
  organization_type_id?: number;
  organization_type_name?: string;
  registration_role?: 'issuer' | 'verifier';
  use_case_description?: string;
  website_url?: string;
  is_authorized_representative?: boolean;
  created_by?: string;
  created_by_email?: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
  member_count?: number;
  members?: OrganizationMember[];
  documents?: OrganizationDocument[];
}

export interface OrganizationType {
  id: string;
  name: string;
  description?: string;
}

export interface OrganizationMember {
  id: number;  // AutoField integer ID from OrganizationMember model
  user: string;
  user_email: string;
  role_in_org: 'verifier_staff' | 'issuer_staff' | 'manager';
  is_active: boolean;
  can_act: boolean;
  joined_at: string;
}

export interface OrganizationDocument {
  id: string;
  organization: string;
  document_type: string;
  file_url: string;
  file_name: string;
  uploaded_by: string;
  uploaded_at: string;
  is_verified: boolean;
  verified_by?: string | null;
  verified_at?: string | null;
}

export interface OrganizationStats {
  total_issued?: number;
  total_revoked?: number;
  total_verified?: number;
  active_schemas?: number;
  total_members?: number;
  total_credentials_issued?: number;
  total_verifications?: number;
  active_members?: number;
}

export interface RegistrationStatus {
  exists: boolean;
  step?: string;
  organization?: {
    id: string;
    name: string;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason?: string | null;
  };
}

export interface RegistrationRequest {
  personal: {
    email: string;
    password: string;
    role: 'issuer' | 'verifier';
    national_id?: string;
    phone?: string;
    username?: string;
  };
  organization: {
    name: string;
    organization_type: string;
    official_email: string;
    official_phone: string;
    country: string;
    city: string;
    address?: string;
  };
  documents: Array<{
    document_type: string;
    document_url: string;
  }>;
  confirm_data: boolean;
}
