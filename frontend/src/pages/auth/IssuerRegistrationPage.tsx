import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { useRegistrationForm } from '@/modules/auth/hooks/useRegistrationForm';
import { registrationHandlers } from '@/modules/auth/services/registration.handlers';
import { registrationApi } from '@/modules/auth/services/registration.api';
import {
  AccountCreationStep,
  OrganizationDetailsStep,
  UseCaseStep,
  AuthorizationStep,
  DocumentsStep,
  ReviewStep,
} from '@/modules/auth/components/RegistrationDialog/steps';

const steps = [
  { title: 'Account', description: 'Create your account' },
  { title: 'Organization', description: 'Organization info' },
  { title: 'Use Case', description: 'Define use case' },
  { title: 'Authorization', description: 'Confirm authorization' },
  { title: 'Documents', description: 'Upload documents' },
  { title: 'Review', description: 'Review & submit' },
];

const FALLBACK_ORG_TYPES = [
  { id: 'university', name: 'University' },
  { id: 'government_agency', name: 'Government Agency' },
  { id: 'hospital_healthcare', name: 'Hospital / Healthcare' },
  { id: 'tvet_training', name: 'TVET / Training Institute' },
  { id: 'private_company', name: 'Private Company' },
  { id: 'ngo_nonprofit', name: 'NGO / Non-Profit' },
  { id: 'financial_institution', name: 'Financial Institution' },
  { id: 'professional_association', name: 'Professional Association' },
  { id: 'school_k12', name: 'School (K-12)' },
  { id: 'certification_body', name: 'Certification Body' },
  { id: 'other', name: 'Other' },
];

export const IssuerRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const {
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
    showToast,
    clearDraft
  } = useRegistrationForm(1);

  // Fetch organization types on mount
  useEffect(() => {
    const fetchOrgTypes = async () => {
      try {
        console.log('Fetching organization types...');
        const response = await registrationApi.getOrgTypes();
        console.log('Org types raw response:', response);

        // Handle different response formats
        let types: Array<{ id: string; name: string }> = [];
        if (response?.success && Array.isArray(response.data)) {
          types = response.data;
        } else if (Array.isArray(response)) {
          types = response;
        }

        if (types.length > 0) {
          console.log('Loaded org types:', types);
          setOrgTypes(types);
        } else {
          console.warn('No org types from API, using defaults');
          setOrgTypes(FALLBACK_ORG_TYPES);
        }
      } catch (error) {
        console.error('Failed to fetch org types, using defaults:', error);
        setOrgTypes(FALLBACK_ORG_TYPES);
      }
    };

    fetchOrgTypes();
  }, []);

  const handleAccountCreation = async () => {
    setIsLoading(true);
    try {
      console.log('Account data being sent:', state.accountData);
      const data = await registrationHandlers.handleAccountCreation(state.accountData, 'issuer');
      setUserId(data.user_id);
      if (data.access_token) {
        localStorage.setItem('authToken', data.access_token);
      }
      setStep(2);
      showToast('✓ Account Created', 'Welcome! Let\'s set up your organization.');
    } catch (error: any) {
      console.error('Account creation error:', error);
      showToast('Account Creation Failed', error.message, 'destructive');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOrganizationDetails = async () => {
    setIsLoading(true);
    try {
      const data = await registrationHandlers.handleOrganizationDetails(state.userId, state.orgData);
      setOrganizationId(data.organization_id);
      setStep(3);
      showToast('Success', 'Organization details saved');
    } catch (error: any) {
      showToast('Error', error.message, 'destructive');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseCaseSubmit = async () => {
    setIsLoading(true);
    try {
      await registrationHandlers.handleUseCaseSubmit(state.userId, state.organizationId, state.useCaseData);
      setStep(4);
      showToast('Success', 'Use case saved');
    } catch (error: any) {
      showToast('Error', error.message, 'destructive');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthorizationConfirm = async () => {
    setIsLoading(true);
    try {
      await registrationHandlers.handleAuthorizationConfirm(
        state.userId,
        state.organizationId,
        state.isAuthorized,
        state.accountData.organization_role
      );
      setStep(5);
      showToast('Success', 'Authorization confirmed');
    } catch (error: any) {
      showToast('Error', error.message, 'destructive');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplicationSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await registrationHandlers.handleApplicationSubmit(state.userId, state.organizationId);
      showToast('Success', 'Application submitted successfully');
      clearDraft(); // Clear registration draft after successful submission
      // Navigate to status page to show admin review progress
      navigate(`/auth/registration-status/${state.organizationId}`);
    } catch (error: any) {
      showToast('Error', error.message, 'destructive');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = async () => {
    if (state.step === 1) await handleAccountCreation();
    else if (state.step === 2) await handleOrganizationDetails();
    else if (state.step === 3) await handleUseCaseSubmit();
    else if (state.step === 4) await handleAuthorizationConfirm();
    else if (state.step === 5) setStep(6);
    else if (state.step === 6) await handleApplicationSubmit();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-gray-900 font-poppins">Register as Issuer</h1>
          <p className="text-gray-600 font-roboto">Complete your organization registration</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-between items-center">
          {steps.map((_, idx) => (
            <div key={idx} className="flex items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                idx + 1 <= state.step ? 'bg-[#009A44] text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {idx + 1 < state.step ? <Check size={16} /> : idx + 1}
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 ${idx + 1 < state.step ? 'bg-[#009A44]' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card className="border-l-4 border-l-[#009A44] shadow-lg">
          <CardHeader>
            <CardTitle className="font-poppins">{steps[Math.min(state.step - 1, steps.length - 1)].title}</CardTitle>
            <p className="text-sm text-gray-600 font-roboto mt-1">{steps[Math.min(state.step - 1, steps.length - 1)].description}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {state.step === 1 && (
              <AccountCreationStep
                data={state.accountData}
                onChange={updateAccountData}
                errors={{}}
              />
            )}

            {state.step === 2 && (
              <OrganizationDetailsStep
                data={state.orgData}
                onChange={updateOrgData}
                errors={{}}
                orgTypes={state.orgTypes}
                orgTypesLoading={state.orgTypesLoading}
              />
            )}

            {state.step === 3 && (
              <UseCaseStep
                data={state.useCaseData}
                onChange={updateUseCaseData}
              />
            )}

            {state.step === 4 && (
              <AuthorizationStep
                isAuthorized={state.isAuthorized}
                onChange={setIsAuthorized}
              />
            )}

            {state.step === 5 && (
              <DocumentsStep
                onFileSelect={async (docType, file) => {
                  try {
                    await registrationApi.uploadDocument(state.organizationId, docType, file);
                    showToast('Success', `${docType} uploaded`);
                  } catch (error) {
                    showToast('Error', 'Failed to upload document', 'destructive');
                  }
                }}
              />
            )}

            {state.step === 6 && (
              <ReviewStep organizationName={state.orgData.organization_name} />
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <div>
            {state.step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(state.step - 1)}
                disabled={state.isLoading}
              >
                <ChevronLeft size={18} className="mr-1" /> Back
              </Button>
            )}
            {state.step === 1 && (
              <div className="w-24" />
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => navigate('/auth/issuer-landing')}
              disabled={state.isLoading}
            >
              Cancel
            </Button>
            {state.step < 6 ? (
              <Button
                onClick={handleContinue}
                disabled={state.isLoading}
                className="bg-[#009A44] hover:bg-[#007A35]"
              >
                {state.isLoading ? 'Processing...' : 'Continue'} <ChevronRight size={18} className="ml-1" />
              </Button>
            ) : (
              <Button
                onClick={handleContinue}
                className="bg-[#009A44] hover:bg-[#007A35]"
              >
                Go to Dashboard
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
