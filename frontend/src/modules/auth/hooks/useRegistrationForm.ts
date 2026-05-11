import { useState, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';

export interface RegistrationFormState {
  accountData: {
    full_name: string;
    email: string;
    phone_number: string;
    password: string;
    confirm_password: string;
    organization_role: string;
  };
  orgData: {
    organization_name: string;
    organization_type: string;
    official_email: string;
    official_phone: string;
    country: string;
    city: string;
    address: string;
  };
  useCaseData: {
    use_case_description: string;
    volume_per_month: string;
  };
  isAuthorized: boolean;
  userId: string;
  organizationId: string;
  step: number;
  isLoading: boolean;
  orgTypes: Array<{ id: string; name: string }>;
  orgTypesLoading: boolean;
}

export const useRegistrationForm = (initialStep: number = 1) => {
  const { toast } = useToast();
  const [state, setState] = useState<RegistrationFormState>({
    accountData: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
      confirm_password: '',
      organization_role: 'Admin'
    },
    orgData: {
      organization_name: '',
      organization_type: '',
      official_email: '',
      official_phone: '',
      country: '',
      city: '',
      address: ''
    },
    useCaseData: {
      use_case_description: '',
      volume_per_month: ''
    },
    isAuthorized: false,
    userId: '',
    organizationId: '',
    step: initialStep,
    isLoading: false,
    orgTypes: [],
    orgTypesLoading: true
  });

  const updateAccountData = useCallback((data: any) => {
    setState(prev => ({ ...prev, accountData: { ...prev.accountData, ...data } }));
  }, []);

  const updateOrgData = useCallback((data: any) => {
    setState(prev => ({ ...prev, orgData: { ...prev.orgData, ...data } }));
  }, []);

  const updateUseCaseData = useCallback((data: any) => {
    setState(prev => ({ ...prev, useCaseData: { ...prev.useCaseData, ...data } }));
  }, []);

  const setIsAuthorized = useCallback((value: boolean) => {
    setState(prev => ({ ...prev, isAuthorized: value }));
  }, []);

  const setUserId = useCallback((id: string) => {
    setState(prev => ({ ...prev, userId: id }));
  }, []);

  const setOrganizationId = useCallback((id: string) => {
    setState(prev => ({ ...prev, organizationId: id }));
  }, []);

  const setStep = useCallback((step: number) => {
    setState(prev => ({ ...prev, step }));
  }, []);

  const setIsLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }));
  }, []);

  const setOrgTypes = useCallback((types: Array<{ id: string; name: string }>) => {
    setState(prev => ({ ...prev, orgTypes: types, orgTypesLoading: false }));
  }, []);

  const setOrgTypesLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, orgTypesLoading: loading }));
  }, []);

  const showToast = useCallback((title: string, description: string, variant?: 'destructive') => {
    toast({ title, description, variant });
  }, [toast]);

  return {
    state,
    updateAccountData,
    updateOrgData,
    updateUseCaseData,
    setIsAuthorized,
    setUserId,
    setOrganizationId,
    setStep,
    setIsLoading,
    setOrgTypes,
    setOrgTypesLoading,
    showToast
  };
};
