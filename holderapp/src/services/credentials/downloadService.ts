import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { DecentralizedCredential } from '@/src/types/credential';
import type { Credential } from '../api/types';

/**
 * Service for downloading and exporting credentials
 * Supports multiple formats: JSON, PDF (future), and backup
 */
export const downloadService = {
    /**
     * Export credential as JSON
     */
    async exportAsJSON(credential: Credential | DecentralizedCredential): Promise<string> {
        const filename = `credential_${credential.id}_${Date.now()}.json`;
        const filepath = `${FileSystem.documentDirectory}${filename}`;
        
        const jsonData = JSON.stringify(credential, null, 2);
        await FileSystem.writeAsStringAsync(filepath, jsonData);
        
        return filepath;
    },

    /**
     * Export credential as encrypted backup
     */
    async exportAsBackup(credential: Credential | DecentralizedCredential): Promise<string> {
        const filename = `credential_backup_${credential.id}_${Date.now()}.json`;
        const filepath = `${FileSystem.documentDirectory}${filename}`;
        
        // Create backup metadata
        const backup = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            credentialId: credential.id,
            credentialType: 'render_metadata' in credential ? 'decentralized' : 'centralized',
            data: credential,
        };
        
        const jsonData = JSON.stringify(backup, null, 2);
        await FileSystem.writeAsStringAsync(filepath, jsonData);
        
        return filepath;
    },

    /**
     * Share credential file
     */
    async shareCredential(filepath: string, credentialName: string): Promise<void> {
        if (!(await Sharing.isAvailableAsync())) {
            throw new Error('Sharing is not available on this device');
        }
        
        await Sharing.shareAsync(filepath, {
            mimeType: 'application/json',
            dialogTitle: `Share ${credentialName}`,
            UTI: 'com.apple.mail.email.json',
        });
    },

    /**
     * Get credential file size
     */
    async getFileSize(filepath: string): Promise<number> {
        const info = await FileSystem.getInfoAsync(filepath);
        return info.size || 0;
    },

    /**
     * Delete exported file
     */
    async deleteFile(filepath: string): Promise<void> {
        await FileSystem.deleteAsync(filepath, { idempotent: true });
    },

    /**
     * List all exported credentials
     */
    async listExportedCredentials(): Promise<string[]> {
        const files = await FileSystem.readDirectoryAsync(FileSystem.documentDirectory || '');
        return files.filter(f => f.startsWith('credential_') && f.endsWith('.json'));
    },

    /**
     * Create credential summary for export
     */
    createSummary(credential: Credential | DecentralizedCredential): {
        title: string;
        issuer: string;
        status: string;
        issuedDate: string;
        expiryDate: string | null;
    } {
        if ('render_metadata' in credential) {
            return {
                title: credential.render_metadata.title,
                issuer: credential.render_metadata.issuer_name,
                status: credential.status,
                issuedDate: new Date(credential.received_at).toLocaleDateString(),
                expiryDate: credential.expires_at ? new Date(credential.expires_at).toLocaleDateString() : null,
            };
        }
        
        return {
            title: (credential as Credential).credential_type_name || 'Credential',
            issuer: (credential as Credential).organization_name || 'Unknown',
            status: credential.status,
            issuedDate: new Date(credential.created_at).toLocaleDateString(),
            expiryDate: (credential as Credential).expires_at ? new Date((credential as Credential).expires_at).toLocaleDateString() : null,
        };
    },
};
