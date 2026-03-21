import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { Presentation, CreatePresentationRequest } from './api/types';
import { authService } from './authService';

class PresentationService {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  /**
   * List all presentations for the authenticated user
   */
  async listPresentations(): Promise<Presentation[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Presentation[]>('/verifications/presentations/', token);
    } catch (error) {
      console.error('PresentationService: List presentations error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || error.body?.error || 'Failed to list presentations');
      }
      
      throw error;
    }
  }

  /**
   * Create a new presentation with selective disclosure
   */
  async createPresentation(
    credentialIds: string[],
    verifierOrgId?: string | null,
    verificationRequestId?: string | null,
    disclosedClaims?: string[],
    disclosedClaimValues?: Record<string, unknown>
  ): Promise<Presentation> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      if (!credentialIds.length) {
        throw new Error('No credential selected for presentation.');
      }

      const selectedValues =
        disclosedClaimValues && Object.keys(disclosedClaimValues).length > 0
          ? disclosedClaimValues
          : null;
      const disclosedClaimsList = Array.isArray(disclosedClaims) ? disclosedClaims : [];
      const disclosedClaimsObject: Record<string, unknown> = selectedValues
        ?? disclosedClaimsList.reduce<Record<string, unknown>>((acc, claim) => {
          acc[claim] = true;
          return acc;
        }, {});

      const optionalFields: Partial<CreatePresentationRequest> = {};
      // Avoid sending explicit nulls because many serializers reject null for optional UUID fields.
      if (verifierOrgId) {
        optionalFields.verifier_org_id = verifierOrgId;
      }
      if (verificationRequestId) {
        optionalFields.verification_request_id = verificationRequestId;
      }

      const credentialId = credentialIds[0];
      const payloadCandidates: CreatePresentationRequest[] = [
        // Most strict shape from holder swagger: credential_id + object disclosed_claims
        {
          credential_id: credentialId,
          disclosed_claims: disclosedClaimsObject,
          ...optionalFields,
        },
        // Some backends still expect disclosed claims as a string array
        {
          credential_id: credentialId,
          disclosed_claims: disclosedClaimsList.length ? disclosedClaimsList : disclosedClaimsObject,
          ...optionalFields,
        },
        // Compatibility with plural credential field
        {
          credential_ids: credentialIds,
          disclosed_claims: disclosedClaimsList.length ? disclosedClaimsList : disclosedClaimsObject,
          ...optionalFields,
        },
        {
          credential_ids: credentialIds,
          disclosed_claims: disclosedClaimsObject,
          ...optionalFields,
        },
      ];

      const seen = new Set<string>();
      const uniquePayloads = payloadCandidates.filter((payload) => {
        const key = JSON.stringify(payload);
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });

      let lastBadRequest: ApiError | undefined;
      for (const requestBody of uniquePayloads) {
        try {
          return await this.apiClient.post<Presentation>(
            '/verifications/presentations/',
            requestBody,
            token
          );
        } catch (error) {
          if (error instanceof ApiError && error.status === 400) {
            lastBadRequest = error;
            continue;
          }
          throw error;
        }
      }

      if (lastBadRequest) {
        throw lastBadRequest;
      }
      throw new Error('Unable to create presentation with supported request formats.');
    } catch (error) {
      console.error('PresentationService: Create presentation error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 400 && (error.body?.errors || error.body?.error)) {
          if (error.body.errors) {
            const messages = Object.entries(error.body.errors)
              .map(([field, errors]) => {
                const list = Array.isArray(errors) ? errors : [String(errors)];
                return `${field}: ${list.join(', ')}`;
              })
              .join('; ');
            throw new Error(`Validation failed: ${messages}`);
          }
          throw new Error(error.body.error || 'Bad request');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || error.body?.error || 'Failed to create presentation');
      }
      
      throw error;
    }
  }

  /**
   * Get presentation details by ID
   */
  async getPresentation(id: string): Promise<Presentation> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Presentation>(`/verifications/presentations/${id}/`, token);
    } catch (error) {
      console.error('PresentationService: Get presentation error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 404) {
          throw new Error('Presentation not found.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || error.body?.error || 'Failed to get presentation');
      }
      
      throw error;
    }
  }

  /**
   * Generate a sharable link for the presentation
   */
  generateShareLink(presentationId: string): string {
    const config = getApiConfig();
    // Assuming the backend or a web verifier can handle links like this
    // We'll use the base URL for now as a placeholder
    return `${config.baseUrl.replace('/api', '')}/verify/p/${presentationId}`;
  }

  /**
   * Generate an alternative link code (short code)
   */
  generateShareCode(presentationId: string): string {
    // In a real app, the backend might return this. 
    // Here we'll just take the last 8 chars of the ID as a surrogate code.
    return presentationId.split('-').pop() || presentationId.substring(0, 8);
  }
}

export const presentationService = new PresentationService();
