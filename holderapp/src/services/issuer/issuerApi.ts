/**
 * Issuer API Service - Handles credential issuance from issuers
 * Integrates with the issuer portal backend for credential requests and issuance
 */
import { ApiClient, ApiError } from '../api/client';
import { getApiConfig } from '../api/config';
import { authService } from '../auth';

const apiClient = new ApiClient(getApiConfig());

export interface IssuerCredentialOffer {
  id: string;
  credential_type: string;
  credential_type_id: string;
  issuer_name: string;
  issuer_id: string;
  organization_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  expires_at: string;
  created_at: string;
  claims_required?: Record<string, any>;
  metadata?: {
    title?: string;
    description?: string;
    visual?: {
      background_color?: string;
      text_color?: string;
      icon?: string;
    };
  };
}

export interface CredentialRequestPayload {
  organization_id: string;
  credential_type_id: string;
  credential_option_id?: string;
  submission_method: 'holder';
  additional_claims?: Record<string, any>;
}

export interface CredentialRequestResponse {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  credential_offer_id?: string;
  created_at: string;
  updated_at: string;
  message?: string;
}

class IssuerApiService {
  /**
   * Get available credential offers for the holder
   */
  async listCredentialOffers(): Promise<IssuerCredentialOffer[]> {
    try {
      const token = await authService.getToken() || undefined;
      const data = await apiClient.get<IssuerCredentialOffer[]>('/credentials/offers/', token);
      return data || [];
    } catch (error) {
      console.error('Error fetching credential offers:', error);
      return [];
    }
  }

  /**
   * Get a specific credential offer
   */
  async getCredentialOffer(offerId: string): Promise<IssuerCredentialOffer | null> {
    try {
      const token = await authService.getToken() || undefined;
      return await apiClient.get<IssuerCredentialOffer>(`/credentials/offers/${offerId}/`, token);
    } catch (error) {
      console.error('Error fetching credential offer:', error);
      return null;
    }
  }

  /**
   * Request a credential from an issuer
   */
  async requestCredential(
    payload: CredentialRequestPayload
  ): Promise<CredentialRequestResponse> {
    try {
      const token = await authService.getToken() || undefined;
      return await apiClient.post<CredentialRequestResponse>(
        '/credentials/requests/',
        payload,
        token
      );
    } catch (error: any) {
      throw new Error(
        error instanceof ApiError ? error.message : 'Failed to request credential'
      );
    }
  }

  /**
   * Accept a credential offer and receive the credential
   */
  async acceptCredentialOffer(
    offerId: string,
    holderDid: string
  ): Promise<{
    credential_jwt: string;
    credential_id: string;
    type: string;
    claims: Record<string, any>;
    rendered_svg?: string;
  }> {
    try {
      const token = await authService.getToken() || undefined;
      return await apiClient.post(
        `/credentials/offers/${offerId}/accept/`,
        { holder_did: holderDid },
        token
      );
    } catch (error: any) {
      throw new Error(
        error instanceof ApiError ? error.message : 'Failed to accept credential offer'
      );
    }
  }

  /**
   * Reject a credential offer
   */
  async rejectCredentialOffer(offerId: string, reason?: string): Promise<void> {
    try {
      const token = await authService.getToken() || undefined;
      await apiClient.post(
        `/credentials/offers/${offerId}/reject/`,
        { reason },
        token
      );
    } catch (error) {
      console.error('Error rejecting credential offer:', error);
    }
  }

  /**
   * Get credential request status
   */
  async getCredentialRequestStatus(
    requestId: string
  ): Promise<CredentialRequestResponse | null> {
    try {
      const token = await authService.getToken() || undefined;
      return await apiClient.get<CredentialRequestResponse>(
        `/credentials/requests/${requestId}/`,
        token
      );
    } catch (error) {
      console.error('Error fetching request status:', error);
      return null;
    }
  }

  /**
   * Get issuer's credential types (for discovery)
   */
  async listIssuerCredentialTypes(
    organizationId?: string
  ): Promise<any[]> {
    try {
      const token = await authService.getToken() || undefined;
      // If organizationId is provided, append it to the path
      const path = organizationId
        ? `/credentials/types/?organization_id=${encodeURIComponent(organizationId)}`
        : '/credentials/types/';
      return await apiClient.get<any[]>(path, token);
    } catch (error) {
      console.error('Error fetching credential types:', error);
      return [];
    }
  }

  /**
   * Get issuer organizations (for discovery)
   */
  async listIssuerOrganizations(
    organizationTypeId?: string
  ): Promise<any[]> {
    try {
      const token = await authService.getToken() || undefined;
      const path = organizationTypeId
        ? `/organizations/?organization_type_id=${encodeURIComponent(organizationTypeId)}`
        : '/organizations/';
      return await apiClient.get<any[]>(path, token);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      return [];
    }
  }

  /**
   * Poll for credential issuance completion
   * Used when a request is pending and we're waiting for the issuer to issue
   */
  async pollCredentialRequest(
    requestId: string,
    maxAttempts = 30,
    intervalMs = 2000
  ): Promise<CredentialRequestResponse | null> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const status = await this.getCredentialRequestStatus(requestId);
      
      if (!status) {
        throw new Error('Request not found');
      }

      if (status.status === 'approved' && status.credential_offer_id) {
        return status;
      }

      if (status.status === 'rejected') {
        throw new Error(status.message || 'Credential request rejected');
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error('Request polling timeout');
  }
}

export const issuerApi = new IssuerApiService();