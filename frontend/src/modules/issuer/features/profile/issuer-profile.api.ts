import { apiClient } from '@/src/services/api';

export interface IssuerProfile {
  id: string;
  issuer_id?: string;
  name: string;
  logo_url?: string;
  seal_url?: string;
  brand_color: string;
  website_url?: string;
  official_email?: string;
  official_phone?: string;
  status: 'pending' | 'approved' | 'revoked';
  approval_date?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Signatory {
  id: string;
  name: string;
  title: string;
  signature_url: string;
  is_primary: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

class IssuerProfileApi {
  async getProfile(): Promise<IssuerProfile> {
    const response = await apiClient.get('/issuer/profile/');
    return response.data;
  }

  async updateProfile(data: Partial<IssuerProfile>): Promise<IssuerProfile> {
    const response = await apiClient.patch('/issuer/profile/', data);
    return response.data;
  }

  async listSignatories(): Promise<Signatory[]> {
    const response = await apiClient.get('/issuer/signatories/');
    return response.data;
  }

  async addSignatory(data: {
    name: string;
    title: string;
    signature_url: string;
    is_primary?: boolean;
  }): Promise<Signatory> {
    const response = await apiClient.post('/issuer/signatories/', data);
    return response.data;
  }

  async updateSignatory(id: string, data: Partial<Signatory>): Promise<Signatory> {
    const response = await apiClient.patch(`/issuer/signatories/${id}/`, data);
    return response.data;
  }

  async deleteSignatory(id: string): Promise<void> {
    await apiClient.delete(`/issuer/signatories/${id}/`);
  }

  async setPrimarySignatory(id: string): Promise<Signatory> {
    const response = await apiClient.post(`/issuer/signatories/${id}/set-primary/`, {});
    return response.data;
  }
}

export const issuerProfileApi = new IssuerProfileApi();
