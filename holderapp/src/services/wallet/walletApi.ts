import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import type { Wallet } from '../api/types';
import { authService } from '../auth';

class WalletApi {
    private apiClient: ApiClient;

    constructor() {
        const config = getApiConfig();
        this.apiClient = new ApiClient(config);
    }

    private async getToken(): Promise<string> {
        const token = await authService.getToken();
        if (!token) throw new Error('Not authenticated.');
        return token;
    }

    async listWallets(): Promise<Wallet[]> {
        const token = await this.getToken();
        return await this.apiClient.get<Wallet[]>('/identity/wallets/', token);
    }

    async createWallet(name: string, deviceId: string): Promise<Wallet> {
        const token = await this.getToken();
        return await this.apiClient.post<Wallet>(
            '/identity/wallets/create/',
            { wallet_name: name, device_id: deviceId },
            token
        );
    }

    async getWallet(id: string): Promise<Wallet> {
        const token = await this.getToken();
        return await this.apiClient.get<Wallet>(`/identity/wallets/${id}/`, token);
    }
}

export const walletApi = new WalletApi();
