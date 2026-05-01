/**
 * Shares API Service
 * 
 * Handles credential sharing with QR code generation and shareable links
 * Uses verification requests and presentations from backend
 */

import { baseClient } from '@/core/api';
import type { ShareCredentialRequest, CredentialShare, ShareStats } from './shares.types';

export interface VerificationRequest {
  id: string;
  request_code: string;
  purpose: string;
  expires_at: string;
  created_at: string;
  status: string;
}

export interface PresentationData {
  id: string;
  holder_did: string;
  presentation_jwt: string;
  disclosed_claims_snapshot: string[];
  created_at: string;
  verification_request?: VerificationRequest;
}

export interface ShareLink {
  id: string;
  url: string;
  qr_data_url: string;
  verification_url: string;
  request_code: string;
  expires_at: string;
}

export const sharesApi = {
  /**
   * Share a credential (wrapper for createPresentation)
   */
  async shareCredential(request: ShareCredentialRequest): Promise<PresentationData> {
    return this.createPresentation(
      request.credentialIds,
      request.disclosedClaims || [],
      request.expiresInMinutes,
      request.callbackUrl
    );
  },

  /**
   * Create a holder-initiated presentation (QR/Link) for sharing credentials
   * This creates a presentation that can be verified by anyone
   */
  async createPresentation(
    credentialIds: string[],
    disclosedClaims: string[] = [],
    expiresInMinutes: number = 10080, // 7 days
    callbackUrl?: string
  ): Promise<PresentationData> {
    try {
      const payload: any = {
        credential_ids: credentialIds,
        disclosed_claims: disclosedClaims,
        expires_in_minutes: expiresInMinutes,
      };
      if (callbackUrl) payload.callback_url = callbackUrl;
      const response = await baseClient.post('/verification/holder/generate/', payload);
      return response.data;
    } catch (error) {
      console.error('Failed to create presentation:', error);
      throw error;
    }
  },

  /**
   * Create a verification request for sharing credentials
   * This generates a shareable link and QR code
   */
  async createVerificationRequest(
    credentialIds: string[],
    purpose: string,
    expiresInDays: number = 7
  ): Promise<VerificationRequest> {
    try {
      const response = await baseClient.post('/verification/requests/', {
        credential_ids: credentialIds,
        purpose,
        expires_in_days: expiresInDays,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to create verification request:', error);
      throw error;
    }
  },

  /**
   * Generate QR code for a verification request
   */
  async generateQRCode(verificationRequestId: string): Promise<ShareLink> {
    try {
      const response = await baseClient.get(
        `/verification/requests/${verificationRequestId}/qr/`
      );
      
      const baseUrl = window.location.origin;
      const shareUrl = `${baseUrl}/holder/share/${verificationRequestId}`;
      
      return {
        id: verificationRequestId,
        url: shareUrl,
        qr_data_url: response.data.qr_data_url,
        verification_url: response.data.verification_url,
        request_code: response.data.request_code,
        expires_at: response.data.expires_at,
      };
    } catch (error) {
      console.error('Failed to generate QR code:', error);
      throw error;
    }
  },

  /**
   * Get all shares (presentations) for the holder
   */
  async getShares(): Promise<CredentialShare[]> {
    try {
      const response = await baseClient.get('/verification/presentations/');
      const presentations = response.data.results || response.data || [];
      
      return presentations.map((p: any) => ({
        shareId: p.id,
        credentialId: p.credential_ids?.[0] || '',
        credentialType: 'Credential',
        verifierId: p.verifier_org?.id || '',
        verifierName: p.verifier_org?.name || 'Unknown Verifier',
        sharedAt: p.created_at,
        expiresAt: p.verification_request?.expires_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        purpose: p.purpose || p.verification_request?.purpose || '',
        status: new Date(p.verification_request?.expires_at || new Date()) > new Date() ? 'active' : 'expired',
        fields: p.disclosed_claims_snapshot || [],
      }));
    } catch (error) {
      console.error('Failed to get shares:', error);
      return [];
    }
  },

  /**
   * Get shares for a specific credential
   */
  async getCredentialShares(credentialId: string): Promise<CredentialShare[]> {
    try {
      const shares = await this.getShares();
      return shares.filter((s) => s.credentialId === credentialId);
    } catch (error) {
      console.error('Failed to get credential shares:', error);
      return [];
    }
  },

  /**
   * Get shares with a specific verifier
   */
  async getVerifierShares(verifierId: string): Promise<CredentialShare[]> {
    try {
      const shares = await this.getShares();
      return shares.filter((s) => s.verifierId === verifierId);
    } catch (error) {
      console.error('Failed to get verifier shares:', error);
      return [];
    }
  },

  /**
   * Get a specific share
   */
  async getShare(shareId: string): Promise<CredentialShare | null> {
    try {
      const shares = await this.getShares();
      return shares.find((s) => s.shareId === shareId) || null;
    } catch (error) {
      console.error('Failed to get share:', error);
      return null;
    }
  },

  /**
   * Revoke a specific share
   */
  async revokeShare(shareId: string): Promise<void> {
    try {
      await baseClient.post(`/verification/presentations/${shareId}/revoke/`);
    } catch (error) {
      console.error('Failed to revoke share:', error);
      throw error;
    }
  },

  /**
   * Revoke all shares for a credential
   */
  async revokeCredentialShares(credentialId: string): Promise<void> {
    try {
      const shares = await this.getCredentialShares(credentialId);
      await Promise.all(shares.map((s) => this.revokeShare(s.shareId)));
    } catch (error) {
      console.error('Failed to revoke credential shares:', error);
      throw error;
    }
  },

  /**
   * Revoke all shares with a verifier
   */
  async revokeVerifierShares(verifierId: string): Promise<void> {
    try {
      const shares = await this.getVerifierShares(verifierId);
      await Promise.all(shares.map((s) => this.revokeShare(s.shareId)));
    } catch (error) {
      console.error('Failed to revoke verifier shares:', error);
      throw error;
    }
  },

  /**
   * Get active shares
   */
  async getActiveShares(): Promise<CredentialShare[]> {
    try {
      const shares = await this.getShares();
      return shares.filter((s) => s.status === 'active');
    } catch (error) {
      console.error('Failed to get active shares:', error);
      return [];
    }
  },

  /**
   * Get expired shares
   */
  async getExpiredShares(): Promise<CredentialShare[]> {
    try {
      const shares = await this.getShares();
      return shares.filter((s) => s.status === 'expired');
    } catch (error) {
      console.error('Failed to get expired shares:', error);
      return [];
    }
  },

  /**
   * Get share statistics
   */
  async getShareStats(): Promise<ShareStats> {
    try {
      const shares = await this.getShares();
      return {
        totalShares: shares.length,
        activeShares: shares.filter((s) => s.status === 'active').length,
        expiredShares: shares.filter((s) => s.status === 'expired').length,
        revokedShares: shares.filter((s) => s.status === 'revoked').length,
      };
    } catch (error) {
      console.error('Failed to get share stats:', error);
      return {
        totalShares: 0,
        activeShares: 0,
        expiredShares: 0,
        revokedShares: 0,
      };
    }
  },
};
