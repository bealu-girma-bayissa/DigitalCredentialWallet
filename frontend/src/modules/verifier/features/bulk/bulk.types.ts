export interface BulkVerificationRequest {
  id: string;
  name: string;
  description?: string;
  presentation_ids: string[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  total_count: number;
  processed_count: number;
  success_count: number;
  failure_count: number;
  created_at: string;
  completed_at?: string;
}

export interface BulkVerificationResult {
  presentation_id: string;
  status: 'success' | 'failure';
  verification_result_id?: string;
  error_message?: string;
  verified_claims?: Record<string, unknown>;
}

export interface CreateBulkVerificationPayload {
  name: string;
  description?: string;
  presentation_ids: string[];
}
