import { ApiError } from '../api/client';
import { didApi } from './didApi';

class DIDService {
    async listDIDs() {
        try {
            return await didApi.listDIDs();
        } catch (error) {
            this.handleError(error, 'list DIDs');
            throw error;
        }
    }

    async getDID(id: string) {
        try {
            return await didApi.getDID(id);
        } catch (error) {
            this.handleError(error, 'get DID');
            throw error;
        }
    }

    private handleError(error: any, context: string) {
        if (error instanceof ApiError) {
            if (error.status === 401) throw new Error('Authentication expired. Please login again.');
            if (error.status === 404) throw new Error('DID not found.');
            if (error.status === -1) throw new Error('Network error. Please check your connection.');
            throw new Error(error.body?.detail || `Failed to ${context}`);
        }
    }
}

export const didService = new DIDService();
