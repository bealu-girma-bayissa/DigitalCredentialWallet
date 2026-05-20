import { registrationApi } from './registration.api';
import type { RegistrationFormState } from '../hooks/useRegistrationForm';

export const registrationHandlers = {
  validateEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  validatePassword: (password: string): boolean => {
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasDigit = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return password.length >= 8 && hasUpper && hasLower && hasDigit && hasSpecial;
  },

  validateAccountData: (data: RegistrationFormState['accountData']): string[] => {
    const errors: string[] = [];

    if (!data.full_name || !data.full_name.trim()) {
      errors.push('Full name is required');
    }

    if (!data.email || !data.email.trim()) {
      errors.push('Email is required');
    } else if (!registrationHandlers.validateEmail(data.email)) {
      errors.push('Invalid email format');
    }

    if (!data.phone_number || !data.phone_number.trim()) {
      errors.push('Phone number is required');
    }

    if (!data.password) {
      errors.push('Password is required');
    } else if (!registrationHandlers.validatePassword(data.password)) {
      errors.push('Password must be 8+ chars with uppercase, lowercase, number, and special character');
    }

    if (data.password !== data.confirm_password) {
      errors.push('Passwords do not match');
    }

    if (!data.organization_role || !data.organization_role.trim()) {
      errors.push('Organization role is required');
    }

    return errors;
  },

  validateOrgData: (data: RegistrationFormState['orgData']): string[] => {
    const errors: string[] = [];

    if (!data.organization_name.trim()) {
      errors.push('Organization name is required');
    }

    if (!data.organization_type) {
      errors.push('Organization type is required');
    }

    if (!data.official_email.trim()) {
      errors.push('Official email is required');
    } else if (!registrationHandlers.validateEmail(data.official_email)) {
      errors.push('Invalid email format');
    }

    if (!data.country.trim()) {
      errors.push('Country is required');
    }

    return errors;
  },

  validateUseCaseData: (data: RegistrationFormState['useCaseData']): string[] => {
    const errors: string[] = [];

    if (!data.use_case_description.trim()) {
      errors.push('Use case description is required');
    }

    return errors;
  },

  handleAccountCreation: async (
    accountData: RegistrationFormState['accountData'],
    registrationRole: 'issuer' | 'verifier'
  ) => {
    const errors = registrationHandlers.validateAccountData(accountData);
    if (errors.length > 0) {
      throw new Error(errors[0]);
    }

    try {
      const response = await registrationApi.createAccount({
        registration_role: registrationRole,
        email: accountData.email,
        full_name: accountData.full_name,
        phone_number: accountData.phone_number,
        password: accountData.password,
        organization_role: accountData.organization_role
      });

      if (!response.success) {
        throw new Error(response.error || response.message || 'Failed to create account');
      }

      return response.data;
    } catch (error: any) {
      let errorMsg = error.response?.data?.error || error.message || 'Failed to create account';
      if (error.response?.data?.missing_fields?.length > 0) {
        errorMsg += `: Missing ${error.response.data.missing_fields.join(', ')}`;
      } else if (error.response?.data?.field) {
        errorMsg += ` (Field: ${error.response.data.field})`;
      }
      throw new Error(errorMsg);
    }
  },

  handleOrganizationDetails: async (
    userId: string,
    orgData: RegistrationFormState['orgData']
  ) => {
    const errors = registrationHandlers.validateOrgData(orgData);
    if (errors.length > 0) {
      throw new Error(errors[0]);
    }

    try {
      const response = await registrationApi.submitOrgDetails({
        user_id: userId,
        ...orgData
      });

      if (!response.success) {
        throw new Error(response.error || response.message || 'Failed to save organization details');
      }

      return response.data;
    } catch (error: any) {
      let errorMsg = error.response?.data?.error || error.message || 'Failed to save organization details';
      if (error.response?.data?.missing?.length > 0) {
        errorMsg += `: Missing ${error.response.data.missing.join(', ')}`;
      } else if (error.response?.data?.field) {
        errorMsg += ` (Field: ${error.response.data.field})`;
      }
      throw new Error(errorMsg);
    }
  },

  handleUseCaseSubmit: async (
    userId: string,
    organizationId: string,
    useCaseData: RegistrationFormState['useCaseData']
  ) => {
    const errors = registrationHandlers.validateUseCaseData(useCaseData);
    if (errors.length > 0) {
      throw new Error(errors[0]);
    }

    const response = await registrationApi.submitUseCase({
      user_id: userId,
      organization_id: organizationId,
      ...useCaseData
    });

    if (!response.success) {
      throw new Error(response.error || response.message || 'Failed to save use case');
    }

    return response.data;
  },

  handleAuthorizationConfirm: async (
    userId: string,
    organizationId: string,
    isAuthorized: boolean,
    organizationRole: string
  ) => {
    if (!isAuthorized) {
      throw new Error('Please confirm you are authorized');
    }

    const response = await registrationApi.confirmAuthorization({
      user_id: userId,
      organization_id: organizationId,
      is_authorized_representative: isAuthorized,
      organization_role: organizationRole
    });

    if (!response.success) {
      throw new Error(response.error || response.message || 'Failed to confirm authorization');
    }

    return response.data;
  },

  handleApplicationSubmit: async (
    userId: string,
    organizationId: string
  ) => {
    const response = await registrationApi.submitApplication({
      user_id: userId,
      organization_id: organizationId
    });

    if (!response.success) {
      throw new Error(response.error || response.message || 'Failed to submit application');
    }

    return response.data;
  }
};
