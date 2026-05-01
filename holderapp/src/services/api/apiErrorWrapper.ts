/**
 * API Error Wrapper
 * 
 * Wraps all API calls to handle errors properly:
 * - User-facing errors: Show friendly message
 * - Background sync errors: Silent handling
 * - Offline errors: Use cached data
 */

import {
  toUserFriendlyError,
  isOfflineError,
  executeBackgroundOperationWithRetry,
} from '../errorHandling';

export interface ApiCallOptions {
  /**
   * Is this a background operation? (sync, auto-refresh, etc.)
   * If true, errors are handled silently
   */
  isBackground?: boolean;
  
  /**
   * Action context for error messages (login, register, sync, etc.)
   */
  action?: string;
  
  /**
   * Function to get cached data if offline
   */
  getCachedData?: () => any;
  
  /**
   * Max retries for background operations
   */
  maxRetries?: number;
  
  /**
   * Delay between retries (ms)
   */
  retryDelayMs?: number;
}

/**
 * Wrapper for API calls with proper error handling
 */
export async function callApi<T>(
  apiCall: () => Promise<T>,
  options: ApiCallOptions = {}
): Promise<T | null> {
  const {
    isBackground = false,
    action = 'fetch',
    getCachedData,
    maxRetries = 3,
    retryDelayMs = 1000,
  } = options;

  try {
    // For background operations, use retry logic
    if (isBackground) {
      return await executeBackgroundOperationWithRetry(
        apiCall,
        action,
        maxRetries,
        retryDelayMs
      );
    }

    // For user-facing operations, just call the API
    return await apiCall();
  } catch (error) {
    // If offline and have cached data, return it
    if (isOfflineError(error) && getCachedData) {
      const cached = getCachedData();
      if (cached) {
        return cached;
      }
    }

    // For background operations, errors are already handled silently
    if (isBackground) {
      return null;
    }

    // For user-facing operations, throw the error
    // The caller should use useError().showError() to display it
    throw error;
  }
}

/**
 * Wrapper for GET requests
 */
export async function apiGet<T>(
  apiCall: () => Promise<T>,
  options: ApiCallOptions = {}
): Promise<T | null> {
  return callApi(apiCall, { ...options, action: options.action || 'fetch' });
}

/**
 * Wrapper for POST requests
 */
export async function apiPost<T>(
  apiCall: () => Promise<T>,
  options: ApiCallOptions = {}
): Promise<T | null> {
  return callApi(apiCall, { ...options, action: options.action || 'save' });
}

/**
 * Wrapper for sync operations (always background)
 */
export async function apiSync<T>(
  apiCall: () => Promise<T>,
  options: Omit<ApiCallOptions, 'isBackground'> = {}
): Promise<T | null> {
  return callApi(apiCall, { ...options, isBackground: true, action: 'sync' });
}

/**
 * Wrapper for list operations (wallets, DIDs, etc.)
 */
export async function apiList<T>(
  apiCall: () => Promise<T>,
  options: ApiCallOptions = {}
): Promise<T | null> {
  return callApi(apiCall, { ...options, action: options.action || 'fetch' });
}
