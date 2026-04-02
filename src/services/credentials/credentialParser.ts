import { DecentralizedCredential } from '@/src/types/credential';
import { AcceptedCredentialResponse, ICredentialParser } from './types';

/**
 * Service responsible for parsing raw API responses and JWTs 
 * into the local domain model for offline usage.
 */
export class CredentialParser implements ICredentialParser {
    /**
     * Maps the backend response strictly to our local DecentralizedCredential structure.
     * Ensure this remains a pure function for easy testing.
     */
    parse(response: AcceptedCredentialResponse, holderDid: string): DecentralizedCredential {
        const { id, credential_jwt, credential_type, render_metadata, fields, expires_at } = response;
        
        return {
            id,
            type: credential_type,
            holder_did: holderDid,
            credential_jwt,
            render_metadata: {
                title: render_metadata.title,
                issuer_name: render_metadata.issuer_name,
                visual: {
                    background_color: render_metadata.visual.background_color || '#12107c',
                    logo_url: render_metadata.visual.logo_url,
                    text_color: render_metadata.visual.text_color || '#FFFFFF',
                },
            },
            fields: fields.map(f => ({
                key: f.key,
                label: f.label,
                value: f.value,
                type: f.type,
                is_protected: f.key === 'private_key' || f.key === 'ssn' || f.key === 'security_code',
            })),
            received_at: new Date().toISOString(),
            expires_at: expires_at,
            status: 'ACTIVE',
            local_metadata: {
                sync_status: 'SYNCHRONIZED',
                last_sync_at: new Date().toISOString(),
                is_biometric_required: true,
            },
        };
    }

    /**
     * Local verification of the JWT structure.
     * In a production environment, this would use a DID-JWT or JOSE library
     * to verify the Issuer's signature using their Public Key from the DID Document.
     */
    async validate(jwt: string): Promise<boolean> {
        if (!jwt) return false;
        
        try {
            const parts = jwt.split('.');
            if (parts.length !== 3) return false; // Basic JWT integrity check
            
            // TODO: Integrate did-jwt or jose for full cryptographic proof verification
            return true;
        } catch (error) {
            console.error('JWT Validation error:', error);
            return false;
        }
    }
}
