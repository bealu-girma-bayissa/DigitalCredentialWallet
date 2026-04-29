import { baseClient } from '@/core/api/baseClient';
import { 
  VerificationResult, 
  ScanResult, 
  ScanRequestPayload,
  VerificationRequestPayload,
  VerificationRequestResult,
  QRData
} from './verify.types';

export const verifyApi = {
  /**
   * Verify a presentation directly using the public endpoint
   * GET /api/verification/verify/{presentation_id}/
   * 
   * Works for both authenticated and unauthenticated users
   * Returns full result for authenticated verifiers, limited result for others
   */
  verifyPresentation: async (presentationId: string): Promise<VerificationResult> => {
    try {
      const response = await baseClient.get<VerificationResult>(`/verification/verify/${presentationId}/`);
      return response.data;
    } catch (error: any) {
      console.error('Verify presentation error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Scan holder presentation (QR code or link)
   * POST /api/verification/verifier/scan/
   * 
   * Accepts:
   * - presentation_id: UUID of the presentation
   * - presentation_link: Full URL to the presentation
   * - qr_content: Raw QR code content
   */
  scanPresentation: async (payload: ScanRequestPayload): Promise<ScanResult> => {
    console.log('Sending scan request:', payload);
    try {
      // Extract presentation ID from various input formats
      let presentationId = payload.presentation_id;
      
      if (!presentationId && payload.presentation_link) {
        // Extract UUID from URL like /verify/p/{id}
        const match = payload.presentation_link.match(/\/verify\/p\/([a-f0-9-]+)/i);
        if (match) {
          presentationId = match[1];
        }
      }
      
      if (!presentationId && payload.qr_content) {
        // Extract UUID from QR content
        const match = payload.qr_content.match(/\/verify\/p\/([a-f0-9-]+)/i);
        if (match) {
          presentationId = match[1];
        }
      }

      if (!presentationId) {
        throw new Error('Could not extract presentation ID from input');
      }

      // Use the public verify endpoint
      const response = await baseClient.get<ScanResult>(`/verification/verify/${presentationId}/`);
      console.log('Scan response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Scan error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Create Verification Request
   * POST /api/verification/requests/
   * 
   * Required fields:
   * - verifier_org_id: UUID of the verifier organization
   * - credential_type_id: UUID of the credential type
   * - required_claims: Array of claim names (optional)
   * - expires_in_days: Number of days until expiration (default: 7)
   */
  createRequest: async (payload: VerificationRequestPayload): Promise<VerificationRequestResult> => {
    try {
      const response = await baseClient.post<VerificationRequestResult>('/verification/requests/', payload);
      return response.data;
    } catch (error: any) {
      console.error('Create request error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * List verification requests for verifier's organizations
   * GET /api/verification/requests/
   * 
   * Query parameters:
   * - organization_id: Filter by organization
   * - credential_type_id: Filter by credential type
   * - is_fulfilled: Filter by fulfillment status (true/false)
   */
  listRequests: async (filters?: {
    organization_id?: string;
    credential_type_id?: string;
    is_fulfilled?: boolean;
  }): Promise<VerificationRequestResult[]> => {
    try {
      const params = new URLSearchParams();
      if (filters?.organization_id) params.append('organization_id', filters.organization_id);
      if (filters?.credential_type_id) params.append('credential_type_id', filters.credential_type_id);
      if (filters?.is_fulfilled !== undefined) params.append('is_fulfilled', String(filters.is_fulfilled));

      const path = params.toString() ? `/verification/requests/?${params.toString()}` : '/verification/requests/';
      const response = await baseClient.get<VerificationRequestResult[]>(path);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('List requests error:', error.response?.data || error.message);
      return [];
    }
  },

  /**
   * Get verification request details
   * GET /api/verification/requests/<request_id>/
   * 
   * Public endpoint - used by holders to see what's being requested
   */
  getRequest: async (requestId: string): Promise<VerificationRequestResult> => {
    try {
      const response = await baseClient.get<VerificationRequestResult>(`/verification/requests/${requestId}/`);
      return response.data;
    } catch (error: any) {
      console.error('Get request error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Fetch QR code for verification request
   * GET /api/verification/requests/<request_id>/qr/
   * 
   * Returns:
   * - qr_data_url: Base64 encoded PNG data URL
   * - verification_url: The URL encoded in the QR
   * - request_code: Short code for the request
   * - request_id: UUID of the request
   * - expires_at: Expiration timestamp
   */
  getQrCode: async (requestId: string): Promise<QRData> => {
    try {
      const response = await baseClient.get<QRData>(`/verification/requests/${requestId}/qr/`);
      return response.data;
    } catch (error: any) {
      console.error('Get QR code error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Download QR code as PNG file
   * GET /api/verification/requests/<request_id>/qr/download/
   */
  downloadQrCode: async (requestId: string): Promise<Blob> => {
    try {
      const response = await baseClient.get(`/verification/requests/${requestId}/qr/download/`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error: any) {
      console.error('Download QR code error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Get full verification result details
   * GET /api/verification/results/{result_id}/
   * 
   * Returns detailed verification result including:
   * - status: 'verified' | 'failed' | 'processing'
   * - verified_claims: Object with verified claim values
   * - errors: Array of error messages if verification failed
   * - verified_at: Timestamp of verification
   */
  getVerificationDetails: async (resultId: string): Promise<VerificationResult> => {
    try {
      const response = await baseClient.get<VerificationResult>(`/verification/results/${resultId}/`);
      return response.data;
    } catch (error: any) {
      console.error('Get verification details error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Get verification result summary
   * GET /api/verification/results/{result_id}/summary/
   * 
   * Returns only required claims summary
   */
  getVerificationSummary: async (resultId: string): Promise<any> => {
    try {
      const response = await baseClient.get(`/verification/results/${resultId}/summary/`);
      return response.data;
    } catch (error: any) {
      console.error('Get verification summary error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * List verification results for verifier's organizations
   * GET /api/verification/results/
   */
  listResults: async (): Promise<VerificationResult[]> => {
    try {
      const response = await baseClient.get<VerificationResult[]>('/verification/results/');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('List results error:', error.response?.data || error.message);
      return [];
    }
  },

  /**
   * Get holder verification history
   * GET /api/verification/holder/history/
   * 
   * Shows all verifications performed on holder's credentials
   */
  getHolderHistory: async (): Promise<any[]> => {
    try {
      const response = await baseClient.get('/verification/holder/history/');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('Get holder history error:', error.response?.data || error.message);
      return [];
    }
  },

  /**
   * Get verified holders for verifier
   * GET /api/verification/verifier/verified-holders/
   * 
   * Shows all holders who have shared credentials with this verifier
   */
  getVerifiedHolders: async (): Promise<any[]> => {
    try {
      const response = await baseClient.get('/verification/verifier/verified-holders/');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('Get verified holders error:', error.response?.data || error.message);
      return [];
    }
  },

  /**
   * Get details of a verified holder
   * GET /api/verification/verifier/verified-holders/<holder_id>/
   */
  getVerifiedHolderDetail: async (holderId: string): Promise<any> => {
    try {
      const response = await baseClient.get(`/verification/verifier/verified-holders/${holderId}/`);
      return response.data;
    } catch (error: any) {
      console.error('Get verified holder detail error:', error.response?.data || error.message);
      throw error;
    }
  },
};
