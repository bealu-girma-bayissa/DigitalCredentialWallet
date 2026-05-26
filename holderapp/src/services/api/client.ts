import { ApiConfig } from './config';
import type { ApiErrorResponse } from './types';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: ApiErrorResponse
  ) {
    super(message);
    this.name = 'ApiError';
    // Prevent stack trace from being included in error serialization
    Object.defineProperty(this, 'stack', {
      value: undefined,
      writable: false,
      enumerable: false,
    });
  }
}

/**
 * API Client for making HTTP requests to real backend
 * 
 * AUTHORIZATION METHODS:
 * 
 * 1. JWT Bearer Token (for most endpoints)
 *    - Passed via Authorization header: "Bearer <token>"
 *    - Used for: /api/users/profile/, /api/wallets/, /api/dids/, etc.
 *    - Backend validates JWT and uses request.user
 * 
 * 2. Sync Token (for sync endpoint only)
 *    - Passed in request body: { sync_token: "..." }
 *    - Used for: /api/sync/
 *    - Backend hashes token and looks up holder
 * 
 * 3. No Auth (public endpoints)
 *    - No token required
 *    - Used for: /api/auth/holder/request-otp/, /api/auth/holder/register/
 *    - Backend applies rate limiting and validation
 */
export class ApiClient {
  private config: ApiConfig;

  constructor(config: ApiConfig) {
    this.config = config;
  }

  /**
   * Get current configuration
   */
  getConfig(): ApiConfig {
    return { ...this.config };
  }

  /**
   * Update base URL
   */
  setBaseUrl(url: string): void {
    this.config.baseUrl = url;
  }

  /**
   * Make a GET request
   */
  async get<T>(path: string, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'GET', undefined, token);
  }

  /**
   * Make a POST request
   */
  async post<T>(path: string, body?: unknown, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'POST', body, token);
  }

  /**
   * Make a POST request with FormData (for file uploads)
   */
  async postFormData<T>(path: string, formData: FormData, token?: string): Promise<T> {
    return this.makeRequestFormData<T>(path, 'POST', formData, token);
  }

  /**
   * Make a PUT request
   */
  async put<T>(path: string, body?: unknown, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'PUT', body, token);
  }

  /**
   * Make a PATCH request
   */
  async patch<T>(path: string, body?: unknown, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'PATCH', body, token);
  }

  /**
   * Make a DELETE request
   */
  async delete<T>(path: string, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'DELETE', undefined, token);
  }

  /**
   * Core request method with error handling and timeout
   */
  private async makeRequest<T>(
    path: string,
    method: string,
    body?: unknown,
    token?: string,
    timeoutMs: number = 30000 // 30 second default timeout
  ): Promise<T> {
    try {
      const headers: Record<string, string> = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const baseUrl = this.config.baseUrl.endsWith('/') ? this.config.baseUrl.slice(0, -1) : this.config.baseUrl;
      const cleanPath = path.startsWith('/') ? path : `/${path}`;
      const url = `${baseUrl}${cleanPath}`;
      
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      
      try {
        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const contentType = response.headers.get('content-type') ?? '';
        const isJson = contentType.includes('application/json');
        
        let payload: unknown;
        if (isJson) {
          payload = await response.json();
        } else {
          const text = await response.text();
          payload = text ? { detail: text } : {};
        }

        if (!response.ok) {
          // Extract user-friendly error message from server response
          let errorMessage = 'Request failed';
          
          if (payload && typeof payload === 'object') {
            // Try different error message fields
            if ('detail' in payload && payload.detail) {
              errorMessage = String(payload.detail);
            } else if ('message' in payload && payload.message) {
              errorMessage = String(payload.message);
            } else if ('error' in payload && payload.error) {
              errorMessage = String(payload.error);
            } else if ('errors' in payload && payload.errors) {
              // Handle validation errors
              const errors = payload.errors as any;
              if (Array.isArray(errors)) {
                errorMessage = errors.map(e => e.message || String(e)).join(', ');
              } else if (typeof errors === 'object') {
                errorMessage = Object.values(errors).map(e => String(e)).join(', ');
              }
            }
          }
          
          throw new ApiError(
            errorMessage,
            response.status,
            payload as ApiErrorResponse
          );
        }

        return payload as T;
      } catch (error) {
        clearTimeout(timeoutId);
        
        // Handle timeout
        if (error instanceof Error && error.name === 'AbortError') {
          throw new ApiError(
            'Request timeout. Please check your internet connection and try again.',
            -2
          );
        }
        
         throw error;
       }
     } catch (error) {
       if (error instanceof ApiError) {
         throw error;
       }

       // Network or other errors
       // Network failures are expected when offline - use debug to reduce log noise
       const errorMsg = error instanceof Error ? error.message : String(error);
       console.debug(`[ApiClient] Network request failed for ${method} ${path}:`, errorMsg);

       // Check if it's a network error (offline)
       const isNetworkError = 
         error instanceof TypeError && 
         (error.message?.includes('Network request failed') || 
          error.message?.includes('Failed to fetch') ||
          error.message?.includes('NetworkError'));

    if (isNetworkError) {
         // Silently log the connection issue for the developer
         // Using console.debug so it doesn't trigger the red error screen in Expo/React Native
         console.debug(`[ApiClient] Connectivity issue detected for ${method} ${path}`);
         
         const connError = new ApiError(
           'Connection failed. The server might be unreachable or your internet is disconnected.',
           -1
         );
         connError.name = 'ConnectionError';
         throw connError;
       }

       throw new ApiError(
         'Connection failed. Please check your internet connection and try again.',
         -1
       );
     }
  }

  /**
   * Core request method for FormData with error handling
   */
  private async makeRequestFormData<T>(
    path: string,
    method: string,
    formData: FormData,
    token?: string
  ): Promise<T> {
    try {
      const headers: Record<string, string> = {
        'Accept': 'application/json',
        // Don't set Content-Type for FormData - browser sets it with boundary
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const baseUrl = this.config.baseUrl.endsWith('/') ? this.config.baseUrl.slice(0, -1) : this.config.baseUrl;
      const cleanPath = path.startsWith('/') ? path : `/${path}`;
      const url = `${baseUrl}${cleanPath}`;
      
      const response = await fetch(url, {
        method,
        headers,
        body: formData,
      });

      const contentType = response.headers.get('content-type') ?? '';
      const isJson = contentType.includes('application/json');
      
      let payload: unknown;
      if (isJson) {
        payload = await response.json();
      } else {
        const text = await response.text();
        payload = text ? { detail: text } : {};
      }

      if (!response.ok) {
        // Extract user-friendly error message from server response
        let errorMessage = 'Request failed';
        
        if (payload && typeof payload === 'object') {
          // Try different error message fields
          if ('detail' in payload && payload.detail) {
            errorMessage = String(payload.detail);
          } else if ('message' in payload && payload.message) {
            errorMessage = String(payload.message);
          } else if ('error' in payload && payload.error) {
            errorMessage = String(payload.error);
          } else if ('errors' in payload && payload.errors) {
            // Handle validation errors
            const errors = payload.errors as any;
            if (Array.isArray(errors)) {
              errorMessage = errors.map(e => e.message || String(e)).join(', ');
            } else if (typeof errors === 'object') {
              errorMessage = Object.values(errors).map(e => String(e)).join(', ');
            }
          }
        }
        
        throw new ApiError(
          errorMessage,
          response.status,
          payload as ApiErrorResponse
        );
      }

       return payload as T;
     } catch (error) {
       if (error instanceof ApiError) {
         throw error;
       }

       // Network or other errors
       // Network failures are expected when offline - use debug to reduce log noise
       const errorMsg = error instanceof Error ? error.message : String(error);
       console.debug(`[ApiClient] Network request failed for ${method} ${path}:`, errorMsg);

       // Check if it's a network error (offline)
       const isNetworkError = 
         error instanceof TypeError && 
         (error.message?.includes('Network request failed') || 
          error.message?.includes('Failed to fetch') ||
          error.message?.includes('NetworkError'));

       if (isNetworkError) {
         throw new ApiError(
           'You appear to be offline. Please check your internet connection and try again.',
           -1
         );
       }

       throw new ApiError(
         'Connection failed. Please check your internet connection and try again.',
         -1
       );
     }
  }
}
