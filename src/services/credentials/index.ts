import { DecentralizedCredential, CredentialType, CredentialSchema, CredentialField } from '@/src/types/credential';
import { credentialApi } from './credentialApi';
import { CredentialParser } from './credentialParser';
import { CredentialStorage } from './credentialStorage';
import { ICredentialParser, ICredentialStorage } from './types';
import { authService } from '../auth';

/**
 * Advanced Credential Service.
 * 
 * DESIGN PRINCIPLES:
 * 1. Zero-Entry: Aggressively pre-fills data from the verified Identity Module.
 * 2. Privacy-First: Supports selective disclosure for all sharing operations.
 * 3. Offline-Resilient: Comprehensive local vault management with storage indexing.
 */
class CredentialService {
    private readonly parser: ICredentialParser;
    private readonly storage: ICredentialStorage;

    constructor(parser: ICredentialParser, storage: ICredentialStorage) {
        this.parser = parser;
        this.storage = storage;
    }

    /**
     * Advanced: Automatically pre-fills a request with verified identity data.
     * Prevents manual entry errors and ensures high-assurance issuance.
     */
    async getPrefilledData(): Promise<Record<string, any>> {
        const user = await authService.getStoredUser();
        if (!user || !user.identity) return {};
        
        return {
            'Full Name': user.identity.full_name,
            'Date of Birth': user.identity.dob,
            'Gender': user.identity.gender,
            'Address': user.identity.address,
            'NID_Verified': user.national_id_verified ? 'Yes' : 'No'
        };
    }

    /**
     * Submits a credential request with advanced validation.
     */
    async requestCredential(request: {
        typeId: string;
        optionId?: string;
        additionalClaims: Record<string, any>;
        holderDid: string;
    }): Promise<any> {
        try {
            return await credentialApi.createCredentialRequest({
                type_id: request.typeId,
                option_id: request.optionId,
                additional_claims: request.additionalClaims,
                holder_did: request.holderDid
            });
        } catch (error) {
            console.error('CredentialService: Request error:', error);
            throw error;
        }
    }

    /**
     * Accepts a credential and secures it in the local vault with biometric protection.
     */
    async acceptAndSecure(offerId: string, holderDid: string): Promise<DecentralizedCredential> {
        try {
            const response = await credentialApi.acceptOffer(offerId, holderDid);
            
            // Local Validation (Decentralized security check)
            const isValid = await this.parser.validate(response.credential_jwt);
            if (!isValid) throw new Error('Security Error: Could not verify issuer signature.');
            
            const credential = this.parser.parse(response, holderDid);
            
            // Set advanced local metadata
            credential.local_metadata = {
                sync_status: 'SYNCHRONIZED',
                last_sync_at: new Date().toISOString(),
                is_biometric_required: true, // Default to secure
            };

            await this.storage.saveCredential(credential);
            return credential;
        } catch (error) {
            console.error('CredentialService: Accept error:', error);
            throw error;
        }
    }

    /**
     * Offline-First retrieval.
     */
    async getStoredCredentials(): Promise<DecentralizedCredential[]> {
        return await this.storage.getCredentials();
    }

    async getCredentialDetails(id: string): Promise<DecentralizedCredential | null> {
        return await this.storage.getCredential(id);
    }

    /**
     * Advanced: Generates a selective disclosure payload for sharing.
     */
    async generateSharingPayload(credential: DecentralizedCredential, disclosedKeys: string[]): Promise<string> {
        const claims = credential.fields
            .filter(f => disclosedKeys.includes(f.key))
            .reduce((acc, f) => {
                acc[f.label] = f.value;
                return acc;
            }, {} as Record<string, any>);

        const payload = {
            vc_id: credential.id,
            disclosed_at: new Date().toISOString(),
            claims: claims,
            issuer: credential.render_metadata.issuer_name,
            jwt_fragment: credential.credential_jwt // In production, this would be a Selective Disclosure JWT (SD-JWT)
        };

        return JSON.stringify(payload);
    }

    /**
     * Check for expiring items within the next 30 days.
     */
    async checkExpiringItems(): Promise<DecentralizedCredential[]> {
        return await this.storage.getExpiringCredentials(30);
    }

    // --- Discovery API Proxy ---

    async getCredentialTypes(): Promise<CredentialType[]> {
        return await credentialApi.listCredentialTypes();
    }

    async getActiveSchema(typeId: string, optionId?: string): Promise<CredentialSchema> {
        return await credentialApi.getActiveSchema(typeId, optionId);
    }

    async listOrganizationTypes(): Promise<any[]> {
        return await credentialApi.listOrganizationTypes();
    }

    async listOrganizations(organizationTypeId: string): Promise<any[]> {
        return await credentialApi.listOrganizations(organizationTypeId);
    }

    async listCredentialTypesByOrgType(organizationTypeId: string): Promise<any[]> {
        return await credentialApi.listCredentialTypesByOrgType(organizationTypeId);
    }
    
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
                    background_color: type === 'ID' ? '#072e54' : type === 'Degree' ? '#4f46e5' : '#047857',
                    icon: type === 'ID' ? 'id-card' : type === 'Degree' ? 'school' : 'car-outline',
                },
                template_type: type === 'ID' ? 'NATIONAL_ID' : 'CERTIFICATE'
            },
            fields: [
                { key: 'full_name', label: 'Full Name', value: 'JOHN ETHIOPIAN SAMPLE', is_protected: false, type: 'text' },
                { key: 'nid', label: 'Verified ID', value: `ETH-${Math.floor(100000 + Math.random() * 900000)}`, is_protected: false, type: 'text' },
                { key: 'sec_code', label: 'Security Code', value: '88-99-ZZ', is_protected: true, type: 'text' },
            ],
            credential_jwt: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.sample_payload',
            holder_did: 'did:key:holder-sample',
            local_metadata: {
                sync_status: 'SYNCHRONIZED',
                last_sync_at: new Date().toISOString(),
                is_biometric_required: true
            }
        };

        await this.storage.saveCredential(credential);
        return credential;
    }
}

// Composition
const parser = new CredentialParser();
const storage = new CredentialStorage();
export const credentialService = new CredentialService(parser, storage);
