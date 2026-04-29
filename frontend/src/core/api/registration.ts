import { baseClient } from '@/core/api/baseClient';

export interface RegisterPersonal {
  email: string;
  username?: string;
  password: string;
  role: 'issuer' | 'verifier' | '';
  national_id?: string;
  phone?: string;
}

export interface RegisterOrganization {
  name: string;
  organization_type: string;
  official_email: string;
  official_phone: string;
  country: string;
  city: string;
  address: string;
  public_key?: string;
  private_key_encrypted?: string;
}

export interface RegisterDocument {
  document_type: string;
  document_url: string;
}

export interface RegisterPayload {
  personal: RegisterPersonal;
  organization: RegisterOrganization;
  documents?: RegisterDocument[];
  confirm_data: boolean;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data?: {
    user_id: string;
    organization_id: string;
    status: string;
    submitted_at: string;
  };
  next_action?: string;
}

export interface DocumentUploadResponse {
  success: boolean;
  document_id: string;
  document_url: string;
  document_type: string;
  file_name: string;
  file_size: number;
  message: string;
}

export interface RegistrationStatusResponse {
  exists: boolean;
  status?: 'pending' | 'approved' | 'rejected';
  organization_name?: string;
  submitted_at?: string;
}

export interface OrganizationType {
  id: string;
  name: string;
  description: string;
}

export const registrationApi = {
  /**
   * Get organization types
   * GET /api/organizations/register/types/
   */
  getOrganizationTypes: async (): Promise<OrganizationType[]> => {
    try {
      const response = await baseClient.get<any>('/organizations/register/types/');
      const data = response.data;
      
      // Handle the response format: { success: true, data: [...] }
      if (data?.data && Array.isArray(data.data)) return data.data;
      if (Array.isArray(data)) return data;
      if (data?.results && Array.isArray(data.results)) return data.results;
      if (data?.organization_types && Array.isArray(data.organization_types)) return data.organization_types;
      
      return [];
    } catch (error) {
      console.error('Error fetching organization types:', error);
      return [];
    }
  },

  /**
   * Register issuer or verifier
   * POST /api/organizations/register/submit/
   */
  submitRegistration: async (payload: RegisterPayload): Promise<RegisterResponse> => {
    try {
      const registrationPayload = {
        personal: {
          email: payload.personal.email,
          password: payload.personal.password,
          role: payload.personal.role,
          username: payload.personal.username || '',
          national_id: payload.personal.national_id || '',
          phone: payload.personal.phone || '',
        },
        organization: {
          name: payload.organization.name,
          organization_type: payload.organization.organization_type,
          official_email: payload.organization.official_email,
          official_phone: payload.organization.official_phone,
          country: payload.organization.country,
          city: payload.organization.city,
          address: payload.organization.address,
        },
        confirm_data: payload.confirm_data
      };

      const response = await baseClient.post<RegisterResponse>(
        '/organizations/register/submit/',
        registrationPayload
      );
      return response.data;
    } catch (error: any) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  /**
   * Upload a document during registration
   * POST /api/organizations/register/upload-document/
   */
  uploadDocument: async (documentType: string, file: File): Promise<DocumentUploadResponse> => {
    const formData = new FormData();
    formData.append('document_type', documentType);
    formData.append('file', file);
    
    try {
      const response = await baseClient.post<DocumentUploadResponse>(
        '/organizations/register/upload-document/',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Document upload error:', error);
      throw error;
    }
  },

  /**
   * Check registration status by email
   * GET /api/organizations/register/status/?email=
   */
  checkStatus: async (email: string): Promise<RegistrationStatusResponse> => {
    try {
      const response = await baseClient.get<RegistrationStatusResponse>(
        `/organizations/register/status/?email=${encodeURIComponent(email)}`
      );
      return response.data;
    } catch (error: any) {
      console.error('Status check error:', error);
      throw error;
    }
  },
};