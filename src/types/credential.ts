/**
 * Visual metadata for premium rendering of the credential card.
 */
export interface CredentialVisualMetadata {
    background_color?: string;
    text_color?: string;
    logo_url?: string;
    hero_image_url?: string;
    icon?: string;
}

/**
 * Metadata provided by the issuer for local rendering.
 */
export interface CredentialRenderMetadata {
    title: string;
    issuer_name: string;
    visual: CredentialVisualMetadata;
    description?: string;
}

/**
 * A "Friendly" representation of a claim field for non-technical users.
 */
export interface CredentialField {
    label: string,
    value: string | number | boolean;
    type: 'text' | 'date' | 'number' | 'image' | 'boolean';
    is_protected?: boolean; // If true, requires biometrics to show value
}

/**
 * Status of the credential in the local vault.
 */
export type LocalCredentialStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'PENDING';

/**
 * The Core Decentralized Credential Object stored locally.
 * This is "Owned" by the holder and exists offline.
 */
export interface DecentralizedCredential {
    /** Unique local identifier */
    id: string;

    /** Type categorization for UI */
    type: string;
    
    /** The DID of the holder this is bound to */
    holder_did: string;
    
    /** The full signed credential (SD-JWT or W3C VC) - Immutable */
    credential_jwt: string;
    
    /** Metadata for UI rendering */
    render_metadata: CredentialRenderMetadata;
    
    /** Array of user-readable fields extracted from the JWT */
    fields: CredentialField[];
    
    /** ISO Dates for lifecycle management */
    received_at: string;
    expires_at: string | null;
    
    /** Current status */
    status: LocalCredentialStatus;
    
    /** Metadata for local management */
    is_favorite?: boolean;
    tags?: string[];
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
