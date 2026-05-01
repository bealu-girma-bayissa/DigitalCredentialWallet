/**
 * useWallets Hook
 * 
 * Fetches wallets with proper error handling:
 * - Shows friendly errors only when needed
 * - Handles offline gracefully
 * - Syncs in background silently
 */

import { useState, useEffect, useCallback } from 'react';
import { useError } from '../contexts/ErrorContext';
import { authApi } from '../services/auth/authApi';
import { apiList } from '../services/api/apiErrorWrapper';
import { isOfflineError } from '../services/errorHandling';

export interface Wallet {
  id: string;
  wallet_name: string;
  device_id: string;
  created_at: string;
  primary_did: string;
  did_count: number;
}

export interface UseWalletsResult {
  wallets: Wallet[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  syncInBackground: () => Promise<void>;
}

/**
 * Hook to fetch and manage wallets
 */
export function useWallets(accessToken: string | null): UseWalletsResult {
  const { showError, logError } = useError();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedWallets, setCachedWallets] = useState<Wallet[]>([]);

  /**
   * Fetch wallets from server
   */
  const fetchWallets = useCallback(async () => {
    if (!accessToken) {
      setError('Not authenticated');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await apiList(
        () => authApi.getWallets(accessToken),
        {
          action: 'fetch',
          isBackground: false,
          getCachedData: () => cachedWallets.length > 0 ? cachedWallets : null,
        }
      );

      if (result) {
        setWallets(result);
        setCachedWallets(result);
      } else if (cachedWallets.length > 0) {
        // Use cached data if fetch failed
        setWallets(cachedWallets);
      }
    } catch (err) {
      // Check if offline
      if (isOfflineError(err)) {
        // Use cached data if available
        if (cachedWallets.length > 0) {
          setWallets(cachedWallets);
          setError(null);
        } else {
          // No cached data and offline
          setError('Unable to load wallets. Please check your internet connection.');
          showError(err, 'fetch');
        }
      } else {
        // Other errors
        setError('Unable to load wallets. Please try again.');
        showError(err, 'fetch');
      }
      logError(err, 'fetchWallets');
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, cachedWallets, showError, logError]);

  /**
   * Sync wallets in background (silent)
   */
  const syncInBackground = useCallback(async () => {
    if (!accessToken) return;

    try {
      const result = await apiList(
        () => authApi.getWallets(accessToken),
        {
          action: 'sync',
          isBackground: true,
          getCachedData: () => cachedWallets.length > 0 ? cachedWallets : null,
        }
      );

      if (result) {
        setWallets(result);
        setCachedWallets(result);
      }
    } catch (err) {
      // Silent error - don't show to user
      logError(err, 'syncWalletsInBackground');
    }
  }, [accessToken, cachedWallets, logError]);

  /**
   * Fetch wallets on mount
   */
  useEffect(() => {
    if (accessToken) {
      fetchWallets();
    }
  }, [accessToken, fetchWallets]);

  return {
    wallets,
    isLoading,
    error,
    refetch: fetchWallets,
    syncInBackground,
  };
}
