// Organization type definitions

export interface OrganizationType {
  id: number;
  name: string;
  description?: string;
}

export interface Organization {
  id: string;
  name: string;
  organization_type: OrganizationType;
  organization_did: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: number;
  user: {
    id: string;
    email: string;
    full_name: string;
  };
  organization: {
    id: string;
    name: string;
  };
  role_in_org: 'issuer_staff' | 'verifier_staff' | 'manager';
  is_active: boolean;
  joined_at: string;
}

export interface OrganizationStats {
  organization: Organization;
  members: {
    total: number;
    issuers: { count: number; list: any[] };
    verifiers: { count: number; list: any[] };
    managers: { count: number; list: any[] };
  };
  credentials: {
    total_issued: number;
    active: number;
    revoked: number;
    unique_holders: number;
  };
  credential_types: {
    created: number;
  };
  verification: {
    requests_created: number;
    requests_fulfilled: number;
    presentations_received: number;
    presentations_verified: number;
  };
}
