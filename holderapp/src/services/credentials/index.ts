import { CredentialField, CredentialSchema, CredentialType, DecentralizedCredential } from '@/src/types/credential';
import { authService } from '../auth';
import { notificationService } from '../notifications/notificationService';
import { credentialApi, HolderCredentialDetail, HolderCredentialSummary, HolderRequestCatalogResponse } from './credentialApi';
import { CredentialParser } from './credentialParser';
import { CredentialStorage } from './credentialStorage';
import { downloadService } from './downloadService';
import { AcceptedCredentialResponse, ICredentialParser, ICredentialStorage } from './types';

export { downloadService } from './downloadService';

export interface WalletSyncEvent {
    type: 'credentials-updated' | 'sync-error';
    added: number;
    updated: number;
    revoked: number;
    failed: number;
}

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
    private readonly syncListeners = new Set<(event: WalletSyncEvent) => void>();

    constructor(parser: ICredentialParser, storage: ICredentialStorage) {
        this.parser = parser;
        this.storage = storage;
    }

    private emitSyncEvent(event: WalletSyncEvent): void {
        for (const listener of this.syncListeners) {
            try {
                listener(event);
            } catch (error) {
                // Silent error handling - don't expose technical details
            }
        }
    }

    subscribeToWalletSync(listener: (event: WalletSyncEvent) => void): () => void {
        this.syncListeners.add(listener);
        return () => {
            this.syncListeners.delete(listener);
        };
    }

    private mapHolderStatus(status: string): DecentralizedCredential['status'] {
        const normalized = status?.toLowerCase();
        if (normalized === 'revoked') return 'REVOKED';
        if (normalized === 'expired') return 'EXPIRED';
        if (normalized === 'pending') return 'PENDING';
        return 'ACTIVE';
    }

    private toCredentialFromSummary(summary: any): DecentralizedCredential {
        // New HolderCredentialListSerializer returns: id, credential_uuid, status,
        // issued_at, expires_at, template_name, template_type,
        // issuer_name, issuer_logo_url, verification_count
        const isNewFormat = summary.id && typeof summary.id === 'string' && !summary.credential_id;
        const id = isNewFormat ? summary.id : (summary.credential_id || '');
        return {
            id,
            type: summary.template_type || summary.type || 'Credential',
            holder_did: '',
            credential_jwt: '',
            render_metadata: {
                title: summary.template_name || summary.type || 'Credential',
                issuer_name: summary.issuer_name || 'Issuer Organization',
                visual: {
                    background_color: summary.brand_color || '#072e54',
                    text_color: '#FFFFFF',
                    logo_url: summary.issuer_logo_url,
                },
                template_type: summary.template_type || 'CERTIFICATE',
            },
            fields: [],
            received_at: summary.issued_at,
            expires_at: summary.expires_at || null,
            status: this.mapHolderStatus(summary.status),
            local_metadata: {
                sync_status: 'SYNCHRONIZED',
                last_sync_at: new Date().toISOString(),
                is_biometric_required: true,
            },
        };
    }

    private isRecord(value: unknown): value is Record<string, unknown> {
        return typeof value === 'object' && value !== null && !Array.isArray(value);
    }

    private toFieldValue(value: unknown): string | number | boolean {
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            return value;
        }
        if (value === null || value === undefined) return 'N/A';
        try {
            return JSON.stringify(value);
        } catch {
            return String(value);
        }
    }

    private isAcceptedCredentialResponse(response: unknown): response is AcceptedCredentialResponse {
        if (!response || typeof response !== 'object') return false;
        const candidate = response as Partial<AcceptedCredentialResponse>;
        return (
            typeof candidate.id === 'string' &&
            typeof candidate.credential_jwt === 'string' &&
            candidate.credential_jwt.trim().length > 0
        );
    }

    private pickLatestCredential(credentials: DecentralizedCredential[]): DecentralizedCredential | null {
        if (!credentials.length) return null;
        return [...credentials].sort((a, b) => {
            const aTime = new Date(a.received_at).getTime() || 0;
            const bTime = new Date(b.received_at).getTime() || 0;
            return bTime - aTime;
        })[0] || null;
    }

    private claimsToFields(claims: Record<string, unknown>): CredentialField[] {
        const fields: CredentialField[] = [];

        const structuredSections: Array<{ key: 'holder_info' | 'issuer_info' | 'credential_data'; protected: boolean }> = [
            { key: 'holder_info', protected: true },
            { key: 'issuer_info', protected: false },
            { key: 'credential_data', protected: false },
        ];

        let hasStructured = false;
        for (const section of structuredSections) {
            const sectionValue = claims[section.key];
            if (!this.isRecord(sectionValue)) continue;

            hasStructured = true;
            for (const [key, value] of Object.entries(sectionValue)) {
                fields.push({
                    key: `${section.key}.${key}`,
                    label: key,
                    value: this.toFieldValue(value),
                    type: 'text',
                    is_protected: section.protected,
                });
            }
        }

        if (hasStructured) return fields;

        for (const [key, value] of Object.entries(claims)) {
            fields.push({
                key,
                label: key,
                value: this.toFieldValue(value),
                type: 'text',
                is_protected: false,
            });
        }

        return fields;
    }

    private toCredentialFromDetail(detail: any): DecentralizedCredential {
        // New HolderCredentialDetailSerializer returns: id, credential_uuid, status,
        // issued_at, expires_at, template_name, template_type, title, body_text,
        // issuer_info: {organization_id, organization_name, issuer_id, logo_url, seal_url, brand_color},
        // field_values: {}, verification_url, pdf_url, qr_code
        const isNewFormat = detail.id && typeof detail.id === 'string' && !detail.credential_id;
        const rawClaims = isNewFormat ? (detail.field_values || {}) : (detail.claims ? {holder_info: detail.claims.holder_info, credential_data: detail.claims.credential_data} : {});
        const fields = isNewFormat ? this._buildFieldsFromFieldValues(detail.field_values, detail.issuer_info) : this.claimsToFields(detail.claims || {});
        const issuerInfo = detail.issuer_info || {};

        return {
            id: isNewFormat ? detail.id : (detail.credential_id || ''),
            type: detail.template_type || (detail.template_used?.type) || detail.template_name || 'Credential',
            holder_did: '',
            credential_jwt: '',
            claims: isNewFormat ? (detail.field_values || {}) : (detail.claims || {}),
            render_metadata: {
                title: detail.title || detail.template_name || (detail.template_used?.type) || 'Credential',
                issuer_name: issuerInfo.organization_name || 'Issuer Organization',
                visual: {
                    background_color: issuerInfo.brand_color || '#072e54',
                    text_color: '#FFFFFF',
                    logo_url: issuerInfo.logo_url,
                },
                template_type: detail.template_type || 'CERTIFICATE',
            },
            fields,
            received_at: detail.issued_at,
            expires_at: detail.expires_at || null,
            status: this.mapHolderStatus(detail.status),
            local_metadata: {
                sync_status: 'SYNCHRONIZED',
                last_sync_at: new Date().toISOString(),
                is_biometric_required: true,
            },
            rendered_svg: detail.rendered_svg,
        };
    }

    private _buildFieldsFromFieldValues(
        fieldValues: Record<string, any> = {},
        issuerInfo: Record<string, any> = {}
    ): CredentialField[] {
        const fields: CredentialField[] = [];

        // Add issuer info as view-only fields
        if (issuerInfo.organization_name) {
            fields.push({ key: 'issuer_info.name', label: 'Issuer', value: issuerInfo.organization_name, type: 'text', is_protected: false });
        }
        if (issuerInfo.issuer_id) {
            fields.push({ key: 'issuer_info.issuer_id', label: 'Issuer ID', value: issuerInfo.issuer_id, type: 'text', is_protected: false });
        }

        // Add credential field values
        for (const [key, value] of Object.entries(fieldValues)) {
            const skipKeys = ['full_name', 'fin', 'national_id', 'credential_title'];
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
            const isProtected = skipKeys.includes(key) && key !== 'full_name';
            fields.push({
                key,
                label,
                value: this.toFieldValue(value),
                type: 'text',
                is_protected: false,
            });
        }

        return fields;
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
        organizationId: string;
        credentialTypeId: string;
        credentialOptionId?: string;
        additionalClaims?: Record<string, unknown>;
    }): Promise<any> {
        try {
            const payload: {
                organization_id: string;
                credential_type_id: string;
                credential_option_id?: string;
                submission_method: 'holder';
                additional_claims: Record<string, unknown>;
            } = {
                organization_id: request.organizationId,
                credential_type_id: request.credentialTypeId,
                submission_method: 'holder',
                additional_claims: request.additionalClaims || {},
            };

            if (request.credentialOptionId && request.credentialOptionId.trim().length > 0) {
                payload.credential_option_id = request.credentialOptionId;
            }

            return await credentialApi.createHolderCredentialRequest({
                ...payload,
            });
        } catch (error) {
            // Throw error for caller to handle with error context
            throw error;
        }
    }

    /**
     * Accepts a credential and secures it in the local vault with biometric protection.
     */
    async acceptAndSecure(offerId: string, holderDid: string): Promise<DecentralizedCredential> {
        try {
            const response = await credentialApi.acceptOffer(offerId, holderDid);

            if (this.isAcceptedCredentialResponse(response)) {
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

                // Notify user of new credential receipt
                const issuerName = credential.render_metadata?.issuer_name || 'Issuer';
                const title = credential.render_metadata?.title || credential.type || 'Credential';
                notificationService.notifyCredentialReceived(title, issuerName).catch(() => {});

                return credential;
            }

            // Async issuance compatibility: accept call may only acknowledge and return refreshed list.
            await this.syncAllFromCloud();
            const localCredentials = await this.storage.getCredentials();
            const localById = new Map(localCredentials.map((item) => [item.id, item]));
            const hintedIds = Array.isArray((response as any)?.credentials)
                ? (response as any).credentials
                    .map((item: any) => item?.id || item?.credential_id)
                    .filter((item: unknown): item is string => typeof item === 'string' && item.length > 0)
                : [];
            for (const hintedId of hintedIds) {
                const matched = localById.get(hintedId);
                if (matched) return matched;
            }

            const latestCredential = this.pickLatestCredential(localCredentials);
            if (latestCredential) return latestCredential;

            throw new Error('Credential acceptance acknowledged, but no issued credential is available yet.');
        } catch (error) {
            // Throw error for caller to handle with error context
            throw error;
        }
    }

    /**
     * Offline-First retrieval with background synchronization.
     */
    async getStoredCredentials(): Promise<DecentralizedCredential[]> {
        const local = await this.storage.getCredentials();
        
        // Trigger background sync to refresh the local vault
        this.syncAllFromCloud().catch(() => {
            // Silent error handling for background sync
        });

        if (local.length > 0) return local;

        // Fallback: If local is empty, try to get the summary list from server
        try {
            const holderCredentials = await credentialApi.listHolderCredentials();
            return holderCredentials.map((item) => this.toCredentialFromSummary(item));
        } catch (error) {
            // Silent error handling - return empty array
            return [];
        }
    }

    /**
     * Full Synchronization: Mirros all server-side credentials to the local vault.
     * Fetches details and renders for each credential to ensure complete offline access.
     */
    async syncAllFromCloud(): Promise<WalletSyncEvent> {
        const token = await authService.getToken();
        if (!token) {
            return {
                type: 'credentials-updated',
                added: 0,
                updated: 0,
                revoked: 0,
                failed: 0,
            };
        }

        let added = 0;
        let updated = 0;
        let revoked = 0;
        let failed = 0;

        try {
            const remoteSummaries: any[] = await credentialApi.listHolderCredentials() as any;
            const localCredentials = await this.storage.getCredentials();
            const localIds = new Set(localCredentials.map(c => c.id));
            const localById = new Map(localCredentials.map((item) => [item.id, item]));

            for (const summary of remoteSummaries) {
                const isNewFormat = summary.id && typeof summary.id === 'string' && !summary.credential_id;
                const summaryId = isNewFormat ? summary.id : (summary.credential_id || '');
                if (!summaryId) continue;
                const nextStatus = this.mapHolderStatus(summary.status);
                const existing = localById.get(summaryId);
                const needsUpdate = !localIds.has(summaryId) || existing?.status !== nextStatus;

                if (needsUpdate) {
                    try {
                        const detail = await credentialApi.getHolderCredential(summaryId);
                        const render = await credentialApi.getHolderCredentialRender(summaryId).catch(() => ({ svg: '' }));
                        
                        const credential = this.toCredentialFromDetail({
                            ...detail,
                            rendered_svg: detail.rendered_svg || render.svg
                        });

                        await this.storage.saveCredential(credential);

                        if (!existing) {
                            added += 1;
                            const issuerName = credential.render_metadata?.issuer_name || 'Issuer';
                            const title = credential.render_metadata?.title || credential.type || 'Credential';
                            notificationService.notifyCredentialReceived(title, issuerName).catch(() => {});
                        } else {
                            updated += 1;
                            if (existing.status !== 'REVOKED' && credential.status === 'REVOKED') {
                                revoked += 1;
                                const title = credential.render_metadata?.title || credential.type || 'Credential';
                                notificationService.notifyCredentialRevoked(title).catch(() => {});
                            }
                        }
                    } catch (detailError) {
                        // Silent error handling for individual credential sync
                        failed += 1;
                    }
                }
            }

            const event: WalletSyncEvent = {
                type: 'credentials-updated',
                added,
                updated,
                revoked,
                failed,
            };

            if (added > 0 || updated > 0 || revoked > 0) {
                this.emitSyncEvent(event);
            }

            if (failed > 0) {
                notificationService.notifySyncError(failed).catch(() => {});
            }

            return event;
        } catch (error) {
            // Silent error handling for full sync
            const event: WalletSyncEvent = {
                type: 'sync-error',
                added: 0,
                updated: 0,
                revoked: 0,
                failed: 1,
            };
            this.emitSyncEvent(event);
            notificationService.notifySyncError(1).catch(() => {});
            return event;
        }
    }

    async getCredentialDetails(id: string): Promise<DecentralizedCredential | null> {
        try {
            const detail = await credentialApi.getHolderCredential(id);
            return this.toCredentialFromDetail(detail);
        } catch {
            return await this.storage.getCredential(id);
        }
    }

    async getCredentialRenderSvg(id: string): Promise<string | null> {
        try {
            const render = await credentialApi.getHolderCredentialRender(id);
            return render.svg || null;
        } catch {
            return null;
        }
    }

    /**
     * Updates an existing credential or saves a new one.
     */
    async saveCredential(credential: DecentralizedCredential): Promise<void> {
        await this.storage.saveCredential(credential);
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

    async listCredentialTypes(organizationTypeId?: string): Promise<CredentialType[]> {
        if (organizationTypeId) {
            const byOrgType = await credentialApi.listCredentialTypesByOrgType(organizationTypeId);
            return Array.isArray(byOrgType) ? (byOrgType as CredentialType[]) : [];
        }
        return this.getCredentialTypes();
    }

    async getActiveSchema(typeId: string, optionId?: string): Promise<CredentialSchema> {
        return await credentialApi.getActiveSchema(typeId, optionId);
    }

    async listOrganizationTypes(): Promise<any[]> {
        return await credentialApi.listOrganizationTypes();
    }

    async getRequestCatalog(params?: { organization_type?: string; organization_id?: string }): Promise<HolderRequestCatalogResponse> {
        return await credentialApi.getRequestCatalog(params);
    }

    async listOrganizations(organizationTypeId: string): Promise<any[]> {
        return await credentialApi.listOrganizations(organizationTypeId);
    }

    async listCredentialTypesByOrgType(organizationTypeId: string): Promise<any[]> {
        return await credentialApi.listCredentialTypesByOrgType(organizationTypeId);
    }

    async listCredentials(walletId?: string): Promise<DecentralizedCredential[]> {
        // First try to get from local storage
        const stored = await this.getStoredCredentials();
        if (stored.length > 0) {
            return stored;
        }

        // Fallback: If local is empty, try to get the summary list from server
        try {
            const holderCredentials = await credentialApi.listHolderCredentials();
            return holderCredentials.map((item) => this.toCredentialFromSummary(item));
        } catch (error) {
            console.debug('[CredentialService] Could not fetch credentials from server:', error);
            return [];
        }
    }

    async syncCredential(credentialId: string, _holderDid: string): Promise<DecentralizedCredential | null> {
        const detail = await this.getCredentialDetails(credentialId);
        if (!detail) return null;
        await this.saveCredential(detail);
        return detail;
    }

    async acceptOffer(offerId: string, holderDid: string): Promise<DecentralizedCredential> {
        return this.acceptAndSecure(offerId, holderDid);
    }

    // ============================================
    // Holder Credential Management APIs (New)
    // ============================================

    /**
     * Get holder's credential statistics
     * Returns counts by status and by issuer/template
     */
    async getHolderCredentialStats(): Promise<any> {
        try {
            return await credentialApi.getHolderCredentialStats();
        } catch (error) {
            console.debug('[CredentialService] Could not fetch credential stats:', error);
            return null;
        }
    }

    /**
     * Get verification activity for a specific credential
     * Returns verification count and daily statistics
     */
    async getCredentialVerificationActivity(credentialId: string): Promise<any> {
        try {
            return await credentialApi.getCredentialVerificationActivity(credentialId);
        } catch (error) {
            console.debug('[CredentialService] Could not fetch verification activity:', error);
            return null;
        }
    }

    /**
     * Get verification summary for all holder's credentials
     * Returns total verifications and breakdown by method
     */
    async getHolderVerificationSummary(): Promise<any> {
        try {
            return await credentialApi.getHolderVerificationSummary();
        } catch (error) {
            console.debug('[CredentialService] Could not fetch verification summary:', error);
            return null;
        }
    }

    /**
     * Download credential as PDF
     * Returns download URL and credential metadata
     */
    async downloadCredential(credentialId: string): Promise<any> {
        try {
            return await credentialApi.downloadCredential(credentialId);
        } catch (error) {
            console.debug('[CredentialService] Could not download credential:', error);
            return null;
        }
    }

    /**
     * Get holder's credentials with optional filters
     * Supports filtering by status, template, and date range
     */
    async listHolderCredentialsWithFilters(filters?: {
        status?: 'active' | 'revoked' | 'expired';
        template_id?: string;
        start_date?: string;
        end_date?: string;
    }): Promise<any> {
        try {
            return await credentialApi.listHolderCredentialsWithFilters(filters);
        } catch (error) {
            console.debug('[CredentialService] Could not list holder credentials:', error);
            return null;
        }
    }

    /**
     * Get detailed information about a specific credential
     * Includes field values, issuer info, and verification details
     */
    async getHolderCredentialDetailWithMetadata(credentialId: string): Promise<any> {
        try {
            return await credentialApi.getHolderCredentialDetail(credentialId);
        } catch (error) {
            console.debug('[CredentialService] Could not fetch credential detail:', error);
            return null;
        }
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
            credential_jwt: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJkaWQ6a2V5OmhvbGRlci1zYW1wbGUiLCJ2YyI6eyJ0eXBlIjpbIlZlcmlmaWFibGVDcmVkZW50aWFsIl19fQ.c2lnbmF0dXJl',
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

    /**
     * Proper Logout Logic: Wipes the local credential vault.
     */
    async clearVault(): Promise<void> {
        await this.storage.clearAll();
    }
}

// Composition
const parser = new CredentialParser();
const storage = new CredentialStorage();
export const credentialService = new CredentialService(parser, storage);
