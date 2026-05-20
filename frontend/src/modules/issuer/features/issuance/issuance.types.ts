export interface IssuanceItem {
    id: string;
    credential_type_id: string;
    credential_type_name?: string;
    holder_did: string;
    status: 'pending' | 'issued' | 'failed' | string;
    created_at: string;
    issued_at?: string;
    error?: string;
}

export interface RevocationItem {
    id: string;
    credential_id: string;
    revoked_at: string;
    reason?: string;
}

export interface IssuanceStats {
    total_issued: number;
    pending_issuances: number;
    failed_issuances: number;
    total_revoked: number;
}

export interface CreateIssuanceForm {
    credential_type_id: string;
    holder_did: string;
    claims: Record<string, string>;
}
