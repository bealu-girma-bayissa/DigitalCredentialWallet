import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';

const REGISTRATION_DRAFT_KEY = 'registration_form_draft';

export interface RegistrationFormState {
  verificationEmail: string;
  emailVerified: boolean;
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

const DEFAULT_STATE: RegistrationFormState = {
  verificationEmail: '',
  emailVerified: false,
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
    country: 'Ethiopia',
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
  step: 1,
  isLoading: false,
  orgTypes: [],
  orgTypesLoading: true
};

const loadDraftFromStorage = (initialStep: number): RegistrationFormState => {
  try {
    const stored = localStorage.getItem(REGISTRATION_DRAFT_KEY);
    if (stored) {
      const draft = JSON.parse(stored);
      // Preserve orgTypes and orgTypesLoading from default, restore everything else
      return { ...draft, orgTypes: [], orgTypesLoading: true };
    }
  } catch (error) {
    console.error('Failed to load registration draft:', error);
  }
  return { ...DEFAULT_STATE, step: initialStep };
};

const saveDraftToStorage = (state: RegistrationFormState) => {
  try {
    localStorage.setItem(REGISTRATION_DRAFT_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save registration draft:', error);
  }
};

export const useRegistrationForm = (initialStep: number = 1) => {
  const { toast } = useToast();
  const [state, setState] = useState<RegistrationFormState>(() => loadDraftFromStorage(initialStep));

  const updateAccountData = useCallback((data: any) => {
    setState(prev => ({ ...prev, accountData: { ...prev.accountData, ...data } }));
  }, []);

  const setVerificationEmail = useCallback((email: string) => {
    setState(prev => ({ ...prev, verificationEmail: email }));
  }, []);

  const setEmailVerified = useCallback((verified: boolean) => {
    setState(prev => ({ ...prev, emailVerified: verified }));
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

  // Auto-save registration state to localStorage
  useEffect(() => {
    saveDraftToStorage(state);
  }, [state.accountData, state.orgData, state.useCaseData, state.isAuthorized, state.userId, state.organizationId, state.step, state.verificationEmail, state.emailVerified]);

  // Optionally add a function to clear the draft (after successful submission)
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(REGISTRATION_DRAFT_KEY);
      setState(DEFAULT_STATE);
    } catch (error) {
      console.error('Failed to clear registration draft:', error);
    }
  }, []);

  return {
    state,
    updateAccountData,
    setVerificationEmail,
    setEmailVerified,
    updateOrgData,
    updateUseCaseData,
    setIsAuthorized,
    setUserId,
    setOrganizationId,
    setStep,
    setIsLoading,
    setOrgTypes,
    setOrgTypesLoading,
    showToast,
    clearDraft
  };
};
