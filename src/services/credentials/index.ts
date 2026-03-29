import { DecentralizedCredential } from '@/src/types/credential';
import { credentialApi } from './credentialApi';
import { CredentialParser } from './credentialParser';
import { CredentialStorage } from './credentialStorage';
import { ICredentialParser, ICredentialStorage } from './types';
import type { Credential, CredentialStatus } from '../api/types';

/**
 * The unified service for Holder Wallet credential management.
 * This is the primary entry point for "Decentralized & Encrypted" flows.
 * 
 * DESIGN PRINCIPLES:
 * 1. Offline-First: Always retrieve from local storage unless specified.
 * 2. Immutable: Once issued and stored, credentials aren't "updated" from server.
 * 3. Secure: All viewing/sharing happens through this service's encryption layer.
 */
class CredentialService {
    private readonly parser: ICredentialParser;
    private readonly storage: ICredentialStorage;

    constructor(parser: ICredentialParser, storage: ICredentialStorage) {
        this.parser = parser;
        this.storage = storage;
    }

    /**
     * Accepts a credential offer from an issuer and stores it securely offline.
     * This completes the "Decentralized Ownership" flow.
     */
    async acceptOffer(offerId: string, holderDid: string): Promise<DecentralizedCredential> {
        try {
            // 1. Fetch from Issuer Backend (Online)
            const response = await credentialApi.acceptOffer(offerId, holderDid);
            
            // 2. Local Signature Validation (Decentralized Proof)
            const isValid = await this.parser.validate(response.credential_jwt);
            if (!isValid) throw new Error('Could not verify issuer signature locally.');
            
            // 3. Parse into local model
            const credential = this.parser.parse(response, holderDid);
            
            // 4. Save to Encrypted Storage (Truly Owned by Holder)
            await this.storage.saveCredential(credential);
            
            return credential;
        } catch (error) {
            console.error('CredentialService: AcceptOffer error:', error);
            throw error;
        }
    }

    /**
     * Lists all credentials currently owned by the holder (Offline).
     */
    async getStoredCredentials(): Promise<DecentralizedCredential[]> {
        return await this.storage.getCredentials();
    }

    /**
     * Gets a specific credential by ID from local vault (Offline).
     */
    async getCredentialDetails(id: string): Promise<DecentralizedCredential | null> {
        return await this.storage.getCredential(id);
    }

    /**
     * Internal update method for status changes and local metadata.
     * Use sparingly as the core credential data is immutable.
     */
    async saveCredential(credential: DecentralizedCredential): Promise<void> {
        await this.storage.saveCredential(credential);
    }

    /**
     * Removes a credential from the local device permanantly.
     */
    async revokeLocalCredential(id: string): Promise<void> {
        await this.storage.deleteCredential(id);
    }

    /**
     * API - Lists all credentials currently assigned to this holder (Online).
     */
    async listCredentials(status?: CredentialStatus): Promise<Credential[]> {
        return await credentialApi.listCredentials(status);
    }

    /**
     * API - Lists organization types (Proxies to Backend).
     */
    async listOrganizationTypes(): Promise<any[]> {
        return await credentialApi.listOrganizationTypes();
    }

    /**
     * API - Lists organizations (Proxies to Backend).
     */
    async listOrganizations(typeId?: string): Promise<any[]> {
        return await credentialApi.listOrganizations(typeId);
    }

    /**
     * API - Lists credential types (Proxies to Backend).
     */
    async listCredentialTypes(typeId?: string): Promise<any[]> {
        return await credentialApi.listCredentialTypes(typeId);
    }

    /**
     * Gets a holder-friendly display representation of a credential from the backend.
     */
    async getDisplayRepresentation(id: string): Promise<any> {
        return await credentialApi.getHolderFriendlyDisplay(id);
    }

    /**
     * Gets schema fields for dynamic form rendering.
     */
    async getSchemaFields(typeId: string): Promise<any> {
        return await credentialApi.getCredentialSchemaFields(typeId);
    }

    /**
     * Simulation - Creates a local sample credential to demonstrate the premium Wallet UI.
     * This resembles the backend issue credential response and allows 
     * testing decentralized viewing/sharing without disconnecting real endpoints.
     */
    async createSampleCredential(type: 'ID' | 'Degree' | 'License'): Promise<DecentralizedCredential> {
        const id = `sample-${Date.now()}`;
        const credential: DecentralizedCredential = {
            id,
            type: type === 'ID' ? 'NATIONAL_ID' : type === 'Degree' ? 'UNIVERSITY_DEGREE' : 'DRIVERS_LICENSE',
            status: 'ACTIVE',
            received_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 31536000000).toISOString(),
            render_metadata: {
                title: type === 'ID' ? 'National Digital ID' : type === 'Degree' ? 'Academic Degree' : 'Drivers License',
                issuer_name: type === 'ID' ? 'Ministry of Identity' : 'Global University',
                visual: {
                    background_color: type === 'ID' ? '#003366' : type === 'Degree' ? '#4F46E5' : '#047857',
                    icon: type === 'ID' ? 'id-card' : type === 'Degree' ? 'school' : 'car-outline',
                    logo_url: 'https://placehold.co/100x100/png'
                }
            },
            fields: [
                { label: 'Full Name', value: 'JOHN SAMPLE DOE', is_protected: false, type: 'text' },
                { label: 'Identifier', value: `ETH-${Math.floor(100000 + Math.random() * 900000)}`, is_protected: false, type: 'text' },
                { label: 'Issue Date', value: new Date().toLocaleDateString(), is_protected: false, type: 'date' },
                { label: 'Security Code', value: '88X-99Z', is_protected: true, type: 'text' },
            ],
            credential_jwt: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.mock_sample_payload_only',
            holder_did: 'did:key:sample-holder-binding-0x123'
        };

        await this.storage.saveCredential(credential);
        return credential;
    }
}

// Composition Root
const parser = new CredentialParser();
const storage = new CredentialStorage();
export const credentialService = new CredentialService(parser, storage);

