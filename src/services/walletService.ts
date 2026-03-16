import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { Wallet } from './api/types';
import { authService } from './authService';

class WalletService {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  /**
   * Check if user has at least one wallet
   */
  async hasWallet(): Promise<boolean> {
    try {
      const wallets = await this.listWallets();
      return Array.isArray(wallets) && wallets.length > 0;
    } catch (error) {
      console.error('WalletService: hasWallet check error:', error);
      return false;
    }
  }

  /**
   * List all wallets for the authenticated user
   */
  async listWallets(): Promise<Wallet[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Wallet[]>('/identity/wallets/', token);
    } catch (error) {
      console.error('WalletService: List wallets error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list wallets');
      }
      
      throw error;
    }
  }

  /**
   * Create a new wallet
   */
  async createWallet(walletName: string, deviceId: string): Promise<Wallet> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.post<Wallet>(
        '/identity/wallets/create/',
        { wallet_name: walletName, device_id: deviceId },
        token
      );
    } catch (error) {
      console.error('WalletService: Create wallet error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 400 && error.body?.errors) {
          const messages = Object.entries(error.body.errors)
            .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
            .join('; ');
          throw new Error(`Validation failed: ${messages}`);
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to create wallet');
      }
      
      throw error;
    }
  }

  /**
   * Get wallet details by ID
   */
  async getWallet(id: string): Promise<Wallet> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Wallet>(`/identity/wallets/${id}/`, token);
    } catch (error) {
      console.error('WalletService: Get wallet error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 404) {
          throw new Error('Wallet not found.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to get wallet');
      }
      
      throw error;
    }
  }
}

export const walletService = new WalletService();
