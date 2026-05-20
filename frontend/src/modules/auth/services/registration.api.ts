import baseClient from '@/core/api/baseClient';

export const registrationApi = {
  // Step 0: Email Verification
  requestEmailVerification: async (email: string) => {
    try {
      console.log('Requesting email verification for:', email);
      const response = await baseClient.post('/organizations/register/request-email-verification/', {
        email
      });
      console.log('Email verification request response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Email verification request error:', error.response?.data || error.message);
      throw error;
    }
  },

  verifyEmail: async (email: string, otpCode: string) => {
    try {
      console.log('Verifying email with OTP');
      const response = await baseClient.post('/organizations/register/verify-email/', {
        email,
        otp_code: otpCode
      });
      console.log('Email verification response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Email verification error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Step 1: Account Creation
  createAccount: async (data: {
    registration_role: 'issuer' | 'verifier';
    email: string;
    full_name: string;
    phone_number: string;
    password: string;
    organization_role: string;
  }) => {
    try {
      console.log('Sending account creation request:', data);
      const response = await baseClient.post('/organizations/register/account-creation/', data);
      console.log('Account creation response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Account creation error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Step 2: Organization Details
  submitOrgDetails: async (data: {
    user_id: string;
    organization_name: string;
    organization_type: string;
    official_email: string;
    official_phone: string;
    country: string;
    city: string;
    address: string;
    website_url?: string;
    registration_number?: string;
  }) => {
    const response = await baseClient.post('/organizations/register/organization-details/', data);
    return response.data;
  },

  // Step 3: Use Case Definition
  submitUseCase: async (data: {
    user_id: string;
    organization_id: string;
    use_case_description: string;
    document_types?: string[];
    volume_per_month?: string;
  }) => {
    const response = await baseClient.post('/organizations/register/use-case/', data);
    return response.data;
  },

  // Step 4: Authorization Confirmation
  confirmAuthorization: async (data: {
    user_id: string;
    organization_id: string;
    is_authorized_representative: boolean;
    organization_role: string;
  }) => {
    const response = await baseClient.post('/organizations/register/authorization/', data);
    return response.data;
  },

  // Step 5: Document Upload
  uploadDocument: async (organizationId: string, documentType: string, file: File) => {
    const formData = new FormData();
    formData.append('organization_id', organizationId);
    formData.append('document_type', documentType);
    formData.append('file', file);

    const response = await baseClient.post('/organizations/register/upload-document/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Step 6: Application Submission
  submitApplication: async (data: {
    user_id: string;
    organization_id: string;
  }) => {
    const response = await baseClient.post('/organizations/register/submit-application/', data);
    return response.data;
  },

  // Get Organization Types
  getOrgTypes: async () => {
    const response = await baseClient.get('/organizations/register/types/');
    return response.data;
  },

  // Check Registration Status
  getRegistrationStatus: async (organizationId: string) => {
    const response = await baseClient.get(`/organizations/register/status/${organizationId}/`);
    return response.data;
  },
};
