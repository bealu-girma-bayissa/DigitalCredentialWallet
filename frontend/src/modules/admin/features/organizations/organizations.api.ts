import { baseClient } from '@/core/api/baseClient';
import { Organization, OrganizationType, OrganizationMember, OrganizationDocument, OrganizationStats, RegistrationStatus } from './organizations.types';

export const organizationsApi = {
  listOrganizations: async (page = 1, pageSize = 25, isActive?: boolean) => {
    const params: any = { page, page_size: pageSize };
    if (isActive !== undefined) {
      params.is_active = isActive;
    }
    const response = await baseClient.get('/organizations/', { params });
    return response.data;
  },

  getOrganization: async (orgId: string) => {
    const response = await baseClient.get(`/organizations/${orgId}/`);
    return response.data;
  },

  updateOrganization: async (orgId: string, updates: any) => {
    const response = await baseClient.patch(`/organizations/${orgId}/`, updates);
    return response.data;
  },

  deleteOrganization: async (orgId: string) => {
    await baseClient.delete(`/organizations/${orgId}/`);
  },

  getOrganizationStats: async (orgId: string) => {
    const response = await baseClient.get(`/organizations/${orgId}/stats/`);
    return response.data as OrganizationStats;
  },

  // Admin endpoints
  getOrganizationDetails: async (orgId: string) => {
    const response = await baseClient.get(`/organizations/admin/organizations/${orgId}/detail/`);
    return response.data as Organization;
  },

  listPendingOrganizations: async () => {
    try {
      const response = await baseClient.get('/organizations/admin/organizations/pending-list/');
      return Array.isArray(response.data) ? response.data : response.data.data || [];
    } catch (error: any) {
      console.error('Error fetching pending organizations:', error);
      return [];
    }
  },

  listVerifierOrganizations: async () => {
    try {
      const response = await baseClient.get('/organizations/admin/organizations/verifier-list/');
      return Array.isArray(response.data) ? response.data : response.data.data || [];
    } catch (error: any) {
      console.error('Error fetching verifier organizations:', error);
      return [];
    }
  },

  listIssuerOrganizations: async () => {
    try {
      const response = await baseClient.get('/organizations/admin/organizations/issuer-list/');
      return Array.isArray(response.data) ? response.data : response.data.data || [];
    } catch (error: any) {
      console.error('Error fetching issuer organizations:', error);
      return [];
    }
  },

  approveOrganization: async (orgId: string, trustLevel: 'low' | 'medium' | 'high' = 'medium') => {
    const response = await baseClient.post(`/organizations/admin/organizations/${orgId}/approve/`, { 
      trust_level: trustLevel 
    });
    return response.data as Organization;
  },

  rejectOrganization: async (orgId: string, reason: string) => {
    const response = await baseClient.post(`/organizations/admin/organizations/${orgId}/reject/`, { 
      reason 
    });
    return response.data as Organization;
  },

  // Member management
  listOrganizationMembers: async (orgId: string) => {
    // The detail endpoint includes the members list
    const response = await baseClient.get(`/organizations/admin/organizations/${orgId}/detail/`);
    return response.data;  // Returns the full detail object with .members
  },

  addOrganizationMember: async (orgId: string, userEmail: string, role: 'verifier_staff' | 'issuer_staff' | 'manager') => {
    const response = await baseClient.post(`/organizations/admin/organizations/${orgId}/members/`, {
      user_email: userEmail,
      role: role,
    });
    return response.data as OrganizationMember;
  },

  changeMemberRole: async (orgId: string, memberId: string, role: string) => {
    // memberId is the OrganizationMember.id (integer AutoField)
    const response = await baseClient.patch(`/organizations/admin/organizations/${orgId}/members/${memberId}/`, {
      role: role,
    });
    return response.data;
  },

  removeOrganizationMember: async (orgId: string, memberId: string) => {
    // memberId is the OrganizationMember.id (integer AutoField)
    const response = await baseClient.delete(`/organizations/admin/organizations/${orgId}/members/${memberId}/`);
    return response.data;
  },

  // Public registration endpoints
  listOrganizationTypes: async () => {
    try {
      const response = await baseClient.get('/organizations/register/types/');
      if (Array.isArray(response.data)) return response.data as OrganizationType[];
      if (response.data.data && Array.isArray(response.data.data)) return response.data.data as OrganizationType[];
      return response.data.types as OrganizationType[] || [];
    } catch (error: any) {
      console.error('Error fetching organization types:', error.response?.status, error.response?.data || error.message);
      return [];
    }
  },

  uploadRegistrationDocument: async (documentType: string, file: File) => {
    const formData = new FormData();
    formData.append('document_type', documentType);
    formData.append('file', file);
    const response = await baseClient.post('/organizations/register/upload-document/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data as { success: boolean; document_url: string };
  },

  submitRegistration: async (registrationData: {
    personal: { email: string; password: string; role: 'issuer' | 'verifier' };
    organization: {
      name: string;
      organization_type: string;
      official_email: string;
      official_phone: string;
      country: string;
      city: string;
      address?: string;
    };
    documents: Array<{ document_type: string; document_url: string }>;
    confirm_data: boolean;
  }) => {
    const response = await baseClient.post('/organizations/register/submit/', registrationData);
    return response.data as { success: boolean; message: string; organization_id: string };
  },

  checkRegistrationStatus: async (email: string) => {
    const response = await baseClient.get('/organizations/register/status/', {
      params: { email },
    });
    return response.data as RegistrationStatus;
  },

  createOrganizationType: async (typeData: { name: string; description?: string; is_active?: boolean }) => {
    const response = await baseClient.post('/organizations/types/', typeData);
    return response.data;
  },
};