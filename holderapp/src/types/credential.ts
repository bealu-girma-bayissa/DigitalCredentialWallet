/**
 * Advanced Credential Logic interfaces.
 * Supports selective disclosure, dynamic rendering, and local sync state.
 */

export interface CredentialVisualMetadata {
    background_color?: string;
    text_color?: string;
    logo_url?: string;
    hero_image_url?: string;
    icon?: string;
    secondary_color?: string; 
}

export type CredentialTemplateType = 
    | 'NATIONAL_ID'         // Standard wallet card (top-half focus)
    | 'CERTIFICATE'         // Document-style (more fields visible)
    | 'BADGE'               // Visual-heavy (for achievements)
    | 'PASS'                // QR-heavy (for events/boarding)

export interface CredentialRenderMetadata {
    title: string;
    issuer_name: string;
    visual: CredentialVisualMetadata;
    template_type?: CredentialTemplateType;
    description?: string;
    issuer_did?: string;
    issuer_verified_status?: string;
}

export type DisclosureState = 'disclosed' | 'hidden' | 'masked';

export interface CredentialField {
    key: string;
    label: string;
    value: string | number | boolean;
    type: 'text' | 'date' | 'number' | 'image' | 'boolean';
    is_protected?: boolean;
    disclosure_state?: DisclosureState;
}

/** 
 * High-level category (e.g., "University Degree")
 */
export interface CredentialType {
    id: string;
    name: string;
    description: string;
    icon?: string;
    has_options: boolean;
}

/**
 * Specific variant (e.g., "Masters Degree")
 */
export interface CredentialOption {
    id: string;
    type_id: string;
    name: string;
    description: string;
}

/**
 * Dynamic schema field for the issuance form
 */
export interface SchemaField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'boolean' | 'select';
    required: boolean;
    is_prefilled: boolean; 
    description?: string;
    validation_rule?: string;
}

export interface CredentialSchema {
    id: string;
    type_id: string;
    option_id?: string;
    fields: SchemaField[];
}

export type LocalCredentialStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'PENDING';
export type SyncStatus = 'SYNCHRONIZED' | 'OFFLINE' | 'STALE' | 'UPDATING';

export interface DecentralizedCredential {
    id: string;
    type: string;
    holder_did: string;
    credential_jwt: string;
    claims?: Record<string, unknown>;
    render_metadata: CredentialRenderMetadata;
    fields: CredentialField[];
    received_at: string;
    expires_at: string | null;
    status: LocalCredentialStatus;
    rendered_svg?: string;
    
    // Advanced Mobile Metadata
    local_metadata: {
        sync_status: SyncStatus;
        last_sync_at: string;
        is_biometric_required: boolean;
        is_favorite?: boolean;
        tags?: string[];
        last_viewed_at?: string;
    };
}

export interface ActivityItem {
    id: string;
    title: string;
    subtitle: string;
    timestamp: string;
    icon: string;
    iconColor: string;
    credentialId?: string;
}
