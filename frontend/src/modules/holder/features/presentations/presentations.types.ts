export interface PresentationHistoryItem {
    id: string;
    credential_type?: string;
    status: 'pending' | 'verified' | 'failed' | 'expired' | string;
    created_at: string;
    disclosed_claims_count?: number;
    verifier_org_name?: string;
    verification_result?: {
        is_valid: boolean;
        verified_at?: string;
        error?: string;
    };
}

export interface PresentationStats {
    total: number;
    verified: number;
    pending: number;
    failed: number;
    expired: number;
}

export interface CreatePresentationPayload {
    credential_ids: string[];
    disclosed_claims?: string[];
    verifier_org_id?: string;
    verification_request_id?: string;
}
