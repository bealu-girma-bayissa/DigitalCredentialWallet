import { ApiError } from './client';
import {
    CreateCredentialRequestRequest,
    CreatePresentationRequest,
    CreateWalletRequest,
    Credential,
    CredentialRequest,
    CredentialStatus,
    DID,
    LoginRequest,
    LoginResponse,
    Presentation,
    RegisterRequest,
    User,
    Wallet
} from './types';

/**
 * Mock service state interface
 */
export interface MockServiceState {
  users: Map<string, User>;
  wallets: Map<string, Wallet>;
  dids: Map<string, DID>;
  credentialRequests: Map<string, CredentialRequest>;
  credentials: Map<string, Credential>;
  presentations: Map<string, Presentation>;
  tokens: Map<string, string>; // token -> email mapping
}

/**
 * Mock service for simulating backend API responses
 */
export class MockService {
  private state: MockServiceState;

  constructor() {
    this.state = {
      users: new Map(),
      wallets: new Map(),
      dids: new Map(),
      credentialRequests: new Map(),
      credentials: new Map(),
      presentations: new Map(),
      tokens: new Map(),
    };
    
    // Initialize with some sample data
    this.initializeSampleData();
  }

  /**
   * Generate a UUID v4
   */
  private generateUUID(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    
    // Fallback UUID generation
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Generate a mock JWT token
   */
  private generateMockToken(email: string): string {
    return `mock-jwt-token-${Date.now()}`;
  }

  /**
   * Validate token and return associated email
   */
  private validateToken(token: string): string {
    const email = this.state.tokens.get(token);
    if (!email) {
      throw new ApiError('Unauthorized', 401, {
        detail: 'Invalid or expired authentication token',
      });
    }
    return email;
  }

  /**
   * Simulate API delay (100-500ms)
   */
  private async simulateDelay(): Promise<void> {
    const delay = Math.floor(Math.random() * 400) + 100;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }

  /**
   * Validate UUID format
   */
  private isValidUUID(id: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  /**
   * Generate ISO 8601 timestamp
   */
  private generateTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * Initialize sample data for testing
   */
  private initializeSampleData(): void {
    // Add sample credentials with different statuses
    const sampleCredential1: Credential = {
      id: this.generateUUID(),
      credential_uuid: this.generateUUID(),
      holder_did: 'did:example:holder123',
      organization: this.generateUUID(),
      organization_name: 'Sample University',
      credential_type: this.generateUUID(),
      credential_type_name: 'Degree Certificate',
      credential_jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      status: 'active',
      issued_at: this.generateTimestamp(),
      expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const sampleCredential2: Credential = {
      id: this.generateUUID(),
      credential_uuid: this.generateUUID(),
      holder_did: 'did:example:holder123',
      organization: this.generateUUID(),
      organization_name: 'Government ID Office',
      credential_type: this.generateUUID(),
      credential_type_name: 'National ID',
      credential_jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      status: 'revoked',
      issued_at: this.generateTimestamp(),
      expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    };

    this.state.credentials.set(sampleCredential1.id, sampleCredential1);
    this.state.credentials.set(sampleCredential2.id, sampleCredential2);
  }

  /**
   * Reset state (useful for testing)
   */
  resetState(): void {
    this.state = {
      users: new Map(),
      wallets: new Map(),
      dids: new Map(),
      credentialRequests: new Map(),
      credentials: new Map(),
      presentations: new Map(),
      tokens: new Map(),
    };
    this.initializeSampleData();
  }

  // ============================================================================
  // Authentication Endpoints
  // ============================================================================

  async register(request: RegisterRequest): Promise<LoginResponse> {
    await this.simulateDelay();

    // Validate required fields
    if (!request.email || !request.password || !request.full_name) {
      throw new ApiError('Validation error', 400, {
        detail: 'Validation failed',
        errors: {
          email: !request.email ? ['This field is required'] : [],
          password: !request.password ? ['This field is required'] : [],
          full_name: !request.full_name ? ['This field is required'] : [],
        },
      });
    }

    // Check if user already exists
    const existingUser = Array.from(this.state.users.values()).find(
      (u) => u.email === request.email
    );
    if (existingUser) {
      throw new ApiError('Validation error', 400, {
        detail: 'User with this email already exists',
      });
    }

    // Create new user
    const user: User = {
      id: this.generateUUID(),
      email: request.email,
      full_name: request.full_name,
      phone: request.phone,
      roles: ['holder'],
    };

    this.state.users.set(user.id, user);

    // Generate tokens
    const accessToken = this.generateMockToken(user.email);
    const refreshToken = this.generateMockToken(user.email);
    this.state.tokens.set(accessToken, user.email);
    this.state.tokens.set(refreshToken, user.email);

    // Create default wallet and DID for new user
    const wallet: Wallet = {
      id: this.generateUUID(),
      wallet_name: 'Default Wallet',
      device_id: 'default-device',
      is_active: true,
      created_at: this.generateTimestamp(),
    };
    this.state.wallets.set(wallet.id, wallet);

    const did: DID = {
      id: this.generateUUID(),
      did: `did:example:${user.id.substring(0, 8)}`,
      method: 'example',
      is_primary: true,
      wallet_id: wallet.id,
      wallet_name: wallet.wallet_name,
      created_at: this.generateTimestamp(),
    };
    this.state.dids.set(did.id, did);

    return {
      user,
      tokens: {
        access: accessToken,
        refresh: refreshToken,
      },
    };
  }

  async login(request: LoginRequest): Promise<LoginResponse> {
    await this.simulateDelay();

    // In mock mode, accept any credentials
    // Find or create user
    let user = Array.from(this.state.users.values()).find(
      (u) => u.email === request.email
    );

    if (!user) {
      // Create user on the fly in mock mode
      user = {
        id: this.generateUUID(),
        email: request.email,
        full_name: 'Mock User',
        roles: ['holder'],
      };
      this.state.users.set(user.id, user);
    }

    // Generate tokens
    const accessToken = this.generateMockToken(user.email);
    const refreshToken = this.generateMockToken(user.email);
    this.state.tokens.set(accessToken, user.email);
    this.state.tokens.set(refreshToken, user.email);

    return {
      user,
      tokens: {
        access: accessToken,
        refresh: refreshToken,
      },
    };
  }

  async logout(token: string): Promise<void> {
    await this.simulateDelay();
    
    // Remove token from state
    this.state.tokens.delete(token);
  }

  // ============================================================================
  // Wallet Endpoints
  // ============================================================================

  async listWallets(token: string): Promise<Wallet[]> {
    await this.simulateDelay();
    this.validateToken(token);
    
    return Array.from(this.state.wallets.values());
  }

  async createWallet(request: CreateWalletRequest, token: string): Promise<Wallet> {
    await this.simulateDelay();
    this.validateToken(token);

    // Validate required fields
    if (!request.wallet_name || !request.device_id) {
      throw new ApiError('Validation error', 400, {
        detail: 'Validation failed',
        errors: {
          wallet_name: !request.wallet_name ? ['This field is required'] : [],
          device_id: !request.device_id ? ['This field is required'] : [],
        },
      });
    }

    const wallet: Wallet = {
      id: this.generateUUID(),
      wallet_name: request.wallet_name,
      device_id: request.device_id,
      is_active: true,
      created_at: this.generateTimestamp(),
    };

    this.state.wallets.set(wallet.id, wallet);
    return wallet;
  }

  async getWallet(id: string, token: string): Promise<Wallet> {
    await this.simulateDelay();
    this.validateToken(token);

    if (!this.isValidUUID(id)) {
      throw new ApiError('Invalid UUID format', 400, {
        detail: 'The provided ID is not a valid UUID',
      });
    }

    const wallet = this.state.wallets.get(id);
    if (!wallet) {
      throw new ApiError('Not found', 404, {
        detail: 'The requested resource does not exist',
      });
    }

    return wallet;
  }

  // ============================================================================
  // DID Endpoints
  // ============================================================================

  async listDIDs(token: string): Promise<DID[]> {
    await this.simulateDelay();
    this.validateToken(token);
    
    return Array.from(this.state.dids.values());
  }

  async getDID(id: string, token: string): Promise<DID> {
    await this.simulateDelay();
    this.validateToken(token);

    if (!this.isValidUUID(id)) {
      throw new ApiError('Invalid UUID format', 400, {
        detail: 'The provided ID is not a valid UUID',
      });
    }

    const did = this.state.dids.get(id);
    if (!did) {
      throw new ApiError('Not found', 404, {
        detail: 'The requested resource does not exist',
      });
    }

    return did;
  }

  // ============================================================================
  // Credential Request Endpoints
  // ============================================================================

  async listCredentialRequests(token: string): Promise<CredentialRequest[]> {
    await this.simulateDelay();
    this.validateToken(token);
    
    return Array.from(this.state.credentialRequests.values());
  }

  async createCredentialRequest(
    request: CreateCredentialRequestRequest,
    token: string
  ): Promise<CredentialRequest> {
    await this.simulateDelay();
    const email = this.validateToken(token);

    // Validate required fields
    if (!request.organization_id || !request.credential_type_id || !request.request_data) {
      throw new ApiError('Validation error', 400, {
        detail: 'Validation failed',
        errors: {
          organization_id: !request.organization_id ? ['This field is required'] : [],
          credential_type_id: !request.credential_type_id ? ['This field is required'] : [],
          request_data: !request.request_data ? ['This field is required'] : [],
        },
      });
    }

    const user = Array.from(this.state.users.values()).find((u) => u.email === email);
    const credentialRequest: CredentialRequest = {
      id: this.generateUUID(),
      holder: user?.id || this.generateUUID(),
      organization: request.organization_id,
      organization_name: 'Mock Organization',
      credential_type: request.credential_type_id,
      credential_type_name: 'Mock Credential Type',
      request_data: request.request_data,
      status: 'pending',
      created_at: this.generateTimestamp(),
    };

    this.state.credentialRequests.set(credentialRequest.id, credentialRequest);
    return credentialRequest;
  }

  async getCredentialRequest(id: string, token: string): Promise<CredentialRequest> {
    await this.simulateDelay();
    this.validateToken(token);

    if (!this.isValidUUID(id)) {
      throw new ApiError('Invalid UUID format', 400, {
        detail: 'The provided ID is not a valid UUID',
      });
    }

    const request = this.state.credentialRequests.get(id);
    if (!request) {
      throw new ApiError('Not found', 404, {
        detail: 'The requested resource does not exist',
      });
    }

    return request;
  }

  // ============================================================================
  // Credential Endpoints
  // ============================================================================

  async listCredentials(token: string, status?: CredentialStatus): Promise<Credential[]> {
    await this.simulateDelay();
    this.validateToken(token);
    
    let credentials = Array.from(this.state.credentials.values());
    
    // Filter by status if provided
    if (status) {
      credentials = credentials.filter((c) => c.status === status);
    }
    
    return credentials;
  }

  async getCredential(id: string, token: string): Promise<Credential> {
    await this.simulateDelay();
    this.validateToken(token);

    if (!this.isValidUUID(id)) {
      throw new ApiError('Invalid UUID format', 400, {
        detail: 'The provided ID is not a valid UUID',
      });
    }

    const credential = this.state.credentials.get(id);
    if (!credential) {
      throw new ApiError('Not found', 404, {
        detail: 'The requested resource does not exist',
      });
    }

    return credential;
  }

  async listCredentialTypes(token: string): Promise<unknown[]> {
    await this.simulateDelay();
    this.validateToken(token);
    
    // Return mock credential types
    return [
      {
        id: this.generateUUID(),
        name: 'Degree Certificate',
        description: 'Academic degree certificate',
        schema: {},
      },
      {
        id: this.generateUUID(),
        name: 'National ID',
        description: 'Government-issued identification',
        schema: {},
      },
      {
        id: this.generateUUID(),
        name: 'Driver License',
        description: 'Driving license credential',
        schema: {},
      },
    ];
  }

  // ============================================================================
  // Presentation Endpoints
  // ============================================================================

  async listPresentations(token: string): Promise<Presentation[]> {
    await this.simulateDelay();
    this.validateToken(token);
    
    return Array.from(this.state.presentations.values());
  }

  async createPresentation(
    request: CreatePresentationRequest,
    token: string
  ): Promise<Presentation> {
    await this.simulateDelay();
    this.validateToken(token);

    // Validate required fields
    if (!request.credential_ids || request.credential_ids.length === 0 || !request.verifier_org_id) {
      throw new ApiError('Validation error', 400, {
        detail: 'Validation failed',
        errors: {
          credential_ids: !request.credential_ids || request.credential_ids.length === 0
            ? ['This field is required and must contain at least one credential ID']
            : [],
          verifier_org_id: !request.verifier_org_id ? ['This field is required'] : [],
        },
      });
    }

    const presentation: Presentation = {
      id: this.generateUUID(),
      wallet: this.generateUUID(),
      holder_did: 'did:example:holder123',
      verifier_org: request.verifier_org_id,
      verifier_org_name: 'Mock Verifier Organization',
      presentation_jwt: `mock-presentation-jwt-${Date.now()}`,
      created_at: this.generateTimestamp(),
    };

    this.state.presentations.set(presentation.id, presentation);
    return presentation;
  }

  async getPresentation(id: string, token: string): Promise<Presentation> {
    await this.simulateDelay();
    this.validateToken(token);

    if (!this.isValidUUID(id)) {
      throw new ApiError('Invalid UUID format', 400, {
        detail: 'The provided ID is not a valid UUID',
      });
    }

    const presentation = this.state.presentations.get(id);
    if (!presentation) {
      throw new ApiError('Not found', 404, {
        detail: 'The requested resource does not exist',
      });
    }

    return presentation;
  }
}

// Export singleton instance
export const mockService = new MockService();
