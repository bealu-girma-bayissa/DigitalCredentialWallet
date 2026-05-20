import { useState } from 'react';
import { DecentralizedCredential } from '@/src/types/credential';
import { downloadService } from '@/src/services/credentials';
import type { Credential } from '@/src/services/api/types';

interface DownloadState {
    isLoading: boolean;
    error: string | null;
    success: boolean;
}

/**
 * Hook for managing credential downloads and exports
 */
export function useCredentialDownload() {
    const [state, setState] = useState<DownloadState>({
        isLoading: false,
        error: null,
        success: false,
    });

    const downloadAsJSON = async (credential: Credential | DecentralizedCredential) => {
        setState({ isLoading: true, error: null, success: false });
        try {
            const filepath = await downloadService.exportAsJSON(credential);
            const summary = downloadService.createSummary(credential);
            
            setState({ isLoading: false, error: null, success: true });
            return { filepath, summary };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to download credential';
            setState({ isLoading: false, error: message, success: false });
            throw error;
        }
    };

    const downloadAsBackup = async (credential: Credential | DecentralizedCredential) => {
        setState({ isLoading: true, error: null, success: false });
        try {
            const filepath = await downloadService.exportAsBackup(credential);
            const summary = downloadService.createSummary(credential);
            
            setState({ isLoading: false, error: null, success: true });
            return { filepath, summary };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to create backup';
            setState({ isLoading: false, error: message, success: false });
            throw error;
        }
    };

    const shareCredential = async (filepath: string, credentialName: string) => {
        setState({ isLoading: true, error: null, success: false });
        try {
            await downloadService.shareCredential(filepath, credentialName);
            setState({ isLoading: false, error: null, success: true });
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to share credential';
            setState({ isLoading: false, error: message, success: false });
            throw error;
        }
    };

    const deleteFile = async (filepath: string) => {
        setState({ isLoading: true, error: null, success: false });
        try {
            await downloadService.deleteFile(filepath);
            setState({ isLoading: false, error: null, success: true });
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to delete file';
            setState({ isLoading: false, error: message, success: false });
            throw error;
        }
    };

    const listExported = async () => {
        try {
            return await downloadService.listExportedCredentials();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to list exported credentials';
            setState({ isLoading: false, error: message, success: false });
            throw error;
        }
    };

    const resetState = () => {
        setState({ isLoading: false, error: null, success: false });
    };

    return {
        ...state,
        downloadAsJSON,
        downloadAsBackup,
        shareCredential,
        deleteFile,
        listExported,
        resetState,
    };
}
