// User and Role type definitions

export interface User {
  id: string;
  email: string;
  full_name: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role: 'ADMIN' | 'HOLDER' | 'ISSUER' | 'VERIFIER';
  roles?: string[];
  role_in_org?: string;
  did?: string;
  is_active: boolean;
  is_staff?: boolean;
  organization_id?: string;
  organization_name?: string;
  national_id?: string;
  created_at: string;
  updated_at?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  HOLDER = 'HOLDER',
  ISSUER = 'ISSUER',
  VERIFIER = 'VERIFIER',
}

export enum RoleInOrg {
  ISSUER_STAFF = 'issuer_staff',
  VERIFIER_STAFF = 'verifier_staff',
  MANAGER = 'manager',
}
