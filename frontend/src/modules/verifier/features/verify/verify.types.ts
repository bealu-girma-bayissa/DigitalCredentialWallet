export interface VerificationResult {
  id: string;
  status: 'success' | 'failure' | 'processing' | 'verified' | 'failed';
  presentation?: string;
  presentation_id?: string;
  verified_claims: Record<string, unknown>;
  errors?: string[];
  verified_at?: string;
  verification_log?: any[];
  holder_did?: string;
  verifier_org?: {
    id: string;
    name: string;
  };
}

export interface VerificationRequestPayload {
  verifier_org_id: string;
  credential_type_id: string;
  required_claims?: string[];
  expires_in_days?: number;
  purpose?: string;
}

export interface VerificationRequestResult {
  id: string;
  request_code: string;
  status: string;
  verifier_org: string | { id: string; name: string };
  credential_type: string | { id: string; name: string };
  credential_blueprint?: string;
  requested_claims?: string[];
  required_claims?: string[];
  nonce?: string;
  expires_at: string;
  created_at?: string;
  is_fulfilled?: boolean;
}

export interface QRData {
  qr_data_url?: string;
  qr_data?: string;
  verification_url?: string;
  request_code?: string;
  request_id?: string;
  id?: string;
  expires_in?: number;
  expires_at?: string;
}

export interface ScanResult {
  id: string;
  status: string;
  presentation?: string;
  presentation_id?: string;
  verified_claims: Record<string, unknown>;
  errors?: string[];
  verified_at?: string;
  holder_did?: string;
  verifier_org?: {
    id: string;
    name: string;
  };
}

export type ScanRequestPayload = {
  presentation_id?: string;
  qr_content?: string;
  presentation_link?: string;
};

export type ScanInputSource = 'manual' | 'qr';

export interface VerificationError {
  code: number;
  message: string;
  type: 'expired' | 'not_found' | 'unauthorized' | 'invalid' | 'server_error';
}
