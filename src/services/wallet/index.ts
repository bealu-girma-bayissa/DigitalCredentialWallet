import { ApiError } from '../api/client';
import { walletApi } from './walletApi';

class WalletService {
    async hasWallet(): Promise<boolean> {
        try {
            const wallets = await walletApi.listWallets();
            return Array.isArray(wallets) && wallets.length > 0;
        } catch {
            return false;
        }
    }

    async listWallets() {
        try {
            return await walletApi.listWallets();
        } catch (error) {
            this.handleError(error, 'list wallets');
            throw error;
        }
    }

    async createWallet(name: string, deviceId: string) {
        try {
            return await walletApi.createWallet(name, deviceId);
        } catch (error) {
            this.handleError(error, 'create wallet');
            throw error;
        }
    }

    async getWallet(id: string) {
        try {
            return await walletApi.getWallet(id);
        } catch (error) {
            this.handleError(error, 'get wallet');
            throw error;
        }
    }

    private handleError(error: any, context: string) {
        if (error instanceof ApiError) {
            if (error.status === 401) throw new Error('Authentication expired. Please login again.');
            if (error.status === 404) throw new Error('Wallet not found.');
            if (error.status === -1) throw new Error('Network error. Please check your connection.');
            if (error.status === 400 && error.body?.errors) {
                const messages = Object.entries(error.body.errors)
                    .map(([f, e]) => `${f}: ${Array.isArray(e) ? e.join(', ') : e}`)
                    .join('; ');
                throw new Error(`Validation failed: ${messages}`);
            }
            throw new Error(error.body?.detail || `Failed to ${context}`);
        }
    }
}

export const walletService = new WalletService();
