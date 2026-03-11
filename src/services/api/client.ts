import { ApiConfig } from './config';
import { mockService } from './mockService';
import type {
  CreateCredentialRequestRequest,
  CreatePresentationRequest,
  CreateWalletRequest,
  CredentialStatus,
  LoginRequest,
  RegisterRequest,
} from './types';
import { ApiErrorResponse } from './types';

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
  }
}

/**
 * API Client for making HTTP requests with mock/real backend switching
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
   * Toggle mock mode
   */
  setMockMode(enabled: boolean): void {
    this.config.useMock = enabled;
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
   * Make a PUT request
   */
  async put<T>(path: string, body?: unknown, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'PUT', body, token);
  }

  /**
   * Make a DELETE request
   */
  async delete<T>(path: string, token?: string): Promise<T> {
    return this.makeRequest<T>(path, 'DELETE', undefined, token);
  }

  /**
   * Core request method with error handling and mock routing
   */
  private async makeRequest<T>(
    path: string,
    method: string,
    body?: unknown,
    token?: string
  ): Promise<T> {
    // Route to mock service if mock mode is enabled
    if (this.config.useMock) {
      return this.routeToMockService<T>(path, method, body, token);
    }

    // Otherwise, make real HTTP request
    try {
      const headers: Record<string, string> = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const url = `${this.config.baseUrl}${path}`;
      
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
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
        throw new ApiError(
          'Request failed',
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
      throw new ApiError('Network request failed', -1);
    }
  }

  /**
   * Route request to mock service based on path and method
   */
  private async routeToMockService<T>(
    path: string,
    method: string,
    body?: unknown,
    token?: string
  ): Promise<T> {
    // Authentication endpoints
    if (path === '/identity/register/' && method === 'POST') {
      return mockService.register(body as RegisterRequest) as Promise<T>;
    }
    if (path === '/identity/login/' && method === 'POST') {
      return mockService.login(body as LoginRequest) as Promise<T>;
    }
    if (path === '/identity/logout/' && method === 'POST') {
      return mockService.logout(token || '') as Promise<T>;
    }

    // Wallet endpoints
    if (path === '/identity/wallets/' && method === 'GET') {
      return mockService.listWallets(token || '') as Promise<T>;
    }
    if (path === '/identity/wallets/' && method === 'POST') {
      return mockService.createWallet(body as CreateWalletRequest, token || '') as Promise<T>;
    }
    if (path.startsWith('/identity/wallets/') && method === 'GET') {
      const id = path.split('/')[3];
      return mockService.getWallet(id, token || '') as Promise<T>;
    }

    // DID endpoints
    if (path === '/identity/dids/' && method === 'GET') {
      return mockService.listDIDs(token || '') as Promise<T>;
    }
    if (path.startsWith('/identity/dids/') && method === 'GET') {
      const id = path.split('/')[3];
      return mockService.getDID(id, token || '') as Promise<T>;
    }

    // Credential request endpoints
    if (path === '/credentials/requests/' && method === 'GET') {
      return mockService.listCredentialRequests(token || '') as Promise<T>;
    }
    if (path === '/credentials/requests/' && method === 'POST') {
      return mockService.createCredentialRequest(
        body as CreateCredentialRequestRequest,
        token || ''
      ) as Promise<T>;
    }
    if (path.startsWith('/credentials/requests/') && method === 'GET') {
      const id = path.split('/')[3];
      return mockService.getCredentialRequest(id, token || '') as Promise<T>;
    }

    // Credential endpoints
    if (path.startsWith('/credentials/') && method === 'GET') {
      if (path === '/credentials/types/') {
        return mockService.listCredentialTypes(token || '') as Promise<T>;
      }
      if (path === '/credentials/' || path.startsWith('/credentials/?')) {
        // Extract status query parameter if present
        const statusMatch = path.match(/status=([^&]+)/);
        const status = statusMatch ? (statusMatch[1] as CredentialStatus) : undefined;
        return mockService.listCredentials(token || '', status) as Promise<T>;
      }
      // Get specific credential
      const parts = path.split('/');
      if (parts.length >= 3 && parts[2]) {
        const id = parts[2];
        return mockService.getCredential(id, token || '') as Promise<T>;
      }
    }

    // Presentation endpoints
    if (path === '/verifications/presentations/' && method === 'GET') {
      return mockService.listPresentations(token || '') as Promise<T>;
    }
    if (path === '/verifications/presentations/' && method === 'POST') {
      return mockService.createPresentation(
        body as CreatePresentationRequest,
        token || ''
      ) as Promise<T>;
    }
    if (path.startsWith('/verifications/presentations/') && method === 'GET') {
      const id = path.split('/')[3];
      return mockService.getPresentation(id, token || '') as Promise<T>;
    }

    // If no route matches, throw error
    throw new ApiError('Not implemented in mock service', 501, {
      detail: `Mock endpoint not implemented: ${method} ${path}`,
    });
  }
}
