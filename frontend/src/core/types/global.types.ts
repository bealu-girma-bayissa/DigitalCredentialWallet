/**
 * Global Type Definitions
 * Shared across all modules
 */

export type UserRole = 'admin' | 'issuer' | 'verifier' | 'holder';

export interface Organization {
  id: number;
  name: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  can_issue: boolean;
  type?: string;
  trust_level?: string;
}

export interface User {
  id: number;
  email: string;
  name?: string;
  full_name?: string;
  username?: string;
  role: string;
  roles?: string[];
  organization_id?: number;
  organization?: Organization;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  detail?: string;
  message?: string;
  error?: string; // Machine-readable error code (e.g., PENDING_APPROVAL)
  errors?: Record<string, string[]>;
}
