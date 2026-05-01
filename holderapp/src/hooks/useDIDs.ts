/**
 * useDIDs Hook
 * 
 * Fetches DIDs with proper error handling:
 * - Shows friendly errors only when needed
 * - Handles offline gracefully
 * - Syncs in background silently
 */

import { useState, useEffect, useCallback } from 'react';
import { useError } from '../contexts/ErrorContext';
import { authApi } from '../services/auth/authApi';
import { apiList } from '../services/api/apiErrorWrapper';
import { isOfflineError } from '../services/errorHandling';

export interface DIDKey {
  id: string;
  public_key: string;
  algorithm: string;
  created_at: string;
}

export interface DID {
  id: string;
  did: string;
  method: string;
  is_primary: boolean;
  created_at: string;
  wallet_id: string;
  wallet_name: string;
  key_count: number;
  keys: DIDKey[];
}

export interface UseDIDsResult {
  dids: DID[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  syncInBackground: () => Promise<void>;
}

/**
 * Hook to fetch and manage DIDs
 */
export function useDIDs(accessToken: string | null): UseDIDsResult {
  const { showError, logError } = useError();
  const [dids, setDIDs] = useState<DID[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedDIDs, setCachedDIDs] = useState<DID[]>([]);

  /**
   * Fetch DIDs from server
   */
  const fetchDIDs = useCallback(async () => {
    if (!accessToken) {
      setError('Not authenticated');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await apiList(
        () => authApi.getDIDs(accessToken),
        {
          action: 'fetch',
          isBackground: false,
          getCachedData: () => cachedDIDs.length > 0 ? cachedDIDs : null,
        }
      );

      if (result) {
        setDIDs(result);
        setCachedDIDs(result);
      } else if (cachedDIDs.length > 0) {
        // Use cached data if fetch failed
        setDIDs(cachedDIDs);
      }
    } catch (err) {
      // Check if offline
      if (isOfflineError(err)) {
        // Use cached data if available
        if (cachedDIDs.length > 0) {
          setDIDs(cachedDIDs);
          setError(null);
        } else {
          // No cached data and offline
          setError('Unable to load DIDs. Please check your internet connection.');
          showError(err, 'fetch');
        }
      } else {
        // Other errors
        setError('Unable to load DIDs. Please try again.');
        showError(err, 'fetch');
      }
      logError(err, 'fetchDIDs');
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, cachedDIDs, showError, logError]);

  /**
   * Sync DIDs in background (silent)
   */
  const syncInBackground = useCallback(async () => {
    if (!accessToken) return;

    try {
      const result = await apiList(
        () => authApi.getDIDs(accessToken),
        {
          action: 'sync',
          isBackground: true,
          getCachedData: () => cachedDIDs.length > 0 ? cachedDIDs : null,
        }
      );

      if (result) {
        setDIDs(result);
        setCachedDIDs(result);
      }
    } catch (err) {
      // Silent error - don't show to user
      logError(err, 'syncDIDsInBackground');
    }
  }, [accessToken, cachedDIDs, logError]);

  /**
   * Fetch DIDs on mount
   */
  useEffect(() => {
    if (accessToken) {
      fetchDIDs();
    }
  }, [accessToken, fetchDIDs]);

  return {
    dids,
    isLoading,
    error,
    refetch: fetchDIDs,
    syncInBackground,
  };
}
