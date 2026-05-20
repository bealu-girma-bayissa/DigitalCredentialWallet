/**
 * Verifications Feature Types
 */

export interface VerificationRequest {
  id: string;
  verifier: {
    id: string;
    name: string;
    logo?: string;
  };
  credentialTypes: string[];
  requestedAt: string;
  expiresAt: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  purpose?: string;
}

export interface VerificationHistory {
  id: string;
  credential: {
    id: string;
    type: string;
  };
  verifier: {
    id: string;
    name: string;
  };
  verifiedAt: string;
  purpose?: string;
  status: 'verified' | 'failed' | 'partial';
}

export interface VerificationStats {
  totalVerifications: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  recentVerifications: number;
}
