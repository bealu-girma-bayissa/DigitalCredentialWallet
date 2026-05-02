export interface VerificationHistoryItem {
  id: string;
  status: 'verified' | 'failed' | 'processing';
  issuer_name: string | null;
  issuer_did: string | null;
  credential_type: string | null;
  verified_claims: Record<string, unknown>;
  verifier_name: string | null;
  verifier_user_email: string | null;
  holder_did?: string;
  created_at: string;
}

export interface VerifiedHolder {
  id: string;
  holder_did: string;
  holder_name?: string;
  last_verified: string;
  verification_count: number;
  credentials_verified: string[];
}

export interface HistoryFilters {
  status?: 'verified' | 'failed' | 'processing';
  credentialType?: string;
  dateFrom?: string;
  dateTo?: string;
  searchTerm?: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
