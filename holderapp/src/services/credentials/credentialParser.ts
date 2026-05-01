import { DecentralizedCredential } from '@/holderapp/src/types/credential';
import { AcceptedCredentialResponse, ICredentialParser } from './types';

/**
 * Service responsible for parsing raw API responses and JWTs 
 * into the local domain model for offline usage.
 * 
 * Security: Now includes cryptographic JWT verification using did-jwt.
 */
export class CredentialParser implements ICredentialParser {
    /**
     * Maps the backend response strictly to our local DecentralizedCredential structure.
     * Ensure this remains a pure function for easy testing.
     * 
     * Security: Includes defensive null checks to prevent crashes.
     */
    parse(response: AcceptedCredentialResponse, holderDid: string): DecentralizedCredential {
        const { id, credential_jwt, credential_type, render_metadata, fields, expires_at } = response;
        
        return {
            id,
            type: credential_type,
            holder_did: holderDid,
            credential_jwt,
            render_metadata: {
                title: render_metadata?.title || 'Credential',
                issuer_name: render_metadata?.issuer_name || 'Unknown Issuer',
                visual: {
                    background_color: render_metadata?.visual?.background_color || '#12107c',
                    logo_url: render_metadata?.visual?.logo_url,
                    text_color: render_metadata?.visual?.text_color || '#FFFFFF',
                },
                template_type: render_metadata?.template_type || 'CERTIFICATE',
            },
            fields: (fields || []).map(f => ({
                key: f.key,
                label: f.label,
                value: f.value,
                type: f.type,
                is_protected: f.key === 'private_key' || f.key === 'ssn' || f.key === 'security_code',
            })),
            received_at: new Date().toISOString(),
            expires_at: expires_at || null,
            status: 'ACTIVE',
            local_metadata: {
                sync_status: 'SYNCHRONIZED',
                last_sync_at: new Date().toISOString(),
                is_biometric_required: true,
            },
        };
    }

    /**
     * Cryptographic verification of the JWT structure and signature.
     * Uses did-jwt library to verify the Issuer's signature using their Public Key.
     * 
     * @param jwt - The credential JWT to verify
     * @returns Promise<boolean> - True if signature is valid and credential is authentic
     */
    async validate(jwt: string): Promise<boolean> {
        if (!jwt) return false;
        
        // Fast structure check first
        if (!isValidJWTStructure(jwt)) {
            console.error('[CredentialParser] Invalid JWT structure');
            return false;
        }
        
        try {
            // Perform full cryptographic verification
            // This will:
            // 1. Decode the JWT
            // 2. Resolve the issuer's DID document
            // 3. Verify the signature using the issuer's public key
            // 4. Check expiration and not-before times
            await verifyCredentialJWT(jwt);
            
            console.log('[CredentialParser] JWT signature verified successfully');
            return true;
        } catch (error) {
            console.error('[CredentialParser] JWT verification failed:', error);
            return false;
        }
    }
}
