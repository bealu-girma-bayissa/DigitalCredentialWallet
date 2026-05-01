import { DecentralizedCredential } from '@/holderapp/src/types/credential';

/**
 * Parameters for accepting a credential offer.
 */
export interface AcceptOfferParams {
    offer_id: string;
    holder_did: string;
}

/**
 * Result of the initial acceptance flow from backend.
 */
export interface AcceptedCredentialResponse {
    id: string;
    credential_jwt: string;
    credential_type: string;
    render_metadata: {
        title: string;
        issuer_name: string;
        visual: {
            background_color?: string;
            logo_url?: string;
            text_color?: string;
            icon?: string;
        };
        template_type?: 'NATIONAL_ID' | 'CERTIFICATE' | 'BADGE' | 'PASS';
    };
    fields: Array<{
        label: string;
        key: string;
        value: string | number | boolean;
        type: 'text' | 'date' | 'number' | 'image' | 'boolean';
    }>;
    expires_at: string | null;
}

/**
 * Interface definition for a service that parses raw credentials.
 */
export interface ICredentialParser {
    /**
     * Parse a raw response/JWT into a DecentralizedCredential model.
     */
    parse(response: AcceptedCredentialResponse, holderDid: string): DecentralizedCredential;
    
    /**
     * Validates the JWT structure and signature locally.
     */
    validate(jwt: string): Promise<boolean>;
}

/**
 * Interface for the secure local storage layer.
 * Upgraded for search, backup, and biometric protection logic.
 */
export interface ICredentialStorage {
    /**
     * Store a credential securely (encrypted).
     */
    saveCredential(credential: DecentralizedCredential): Promise<void>;
    
    /**
     * Retrieve all stored credentials (decrypted).
     */
    getCredentials(): Promise<DecentralizedCredential[]>;
    
    /**
     * Retrieve a specific credential by ID.
     */
    getCredential(id: string): Promise<DecentralizedCredential | null>;
    
    /**
     * Remove a credential from storage.
     */
    deleteCredential(id: string): Promise<void>;

    /**
     * Checks if any credentials are expiring within a certain timeframe.
     */
    getExpiringCredentials(daysThreshold: number): Promise<DecentralizedCredential[]>;

    /**
     * Creates a secure backup of the entire vault metadata.
     */
    createVaultBackup(): Promise<string>;

    /**
     * Clears all credentials from storage.
     */
    clearAll(): Promise<void>;
}
