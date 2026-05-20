export interface VerificationRequestItem {
    id: string;
    verifier_org_id: string;
    verifier_org_name?: string;
    required_claims?: string[];
    purpose?: string;
    expires_at?: string;
    created_at: string;
    status: 'pending' | 'completed' | 'expired' | string;
}

export interface VerificationResultItem {
    id: string;
    presentation_id: string;
    verification_request_id: string;
    is_valid: boolean;
    verified_at: string;
    error?: string;
    credential_type?: string;
    holder_did?: string;
    disclosed_claims?: Record<string, unknown>;
}

export interface VerificationStats {
    total_requests: number;
    pending_requests: number;
    completed_requests: number;
    expired_requests: number;
    total_verifications: number;
    successful_verifications: number;
    failed_verifications: number;
}

export interface CreateVerificationRequestForm {
    required_claims: string[];
    purpose: string;
    expires_in_minutes: number;
}
