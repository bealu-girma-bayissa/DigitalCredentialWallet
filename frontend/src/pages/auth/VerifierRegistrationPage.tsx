import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft, Check, Info } from 'lucide-react';
import { useRegistrationForm } from '@/modules/auth/hooks/useRegistrationForm';
import { registrationHandlers } from '@/modules/auth/services/registration.handlers';
import { registrationApi } from '@/modules/auth/services/registration.api';
import {
  EmailVerificationStep,
  AccountCreationStep,
  OrganizationDetailsStep,
  UseCaseStep,
  AuthorizationStep,
  ReviewStep,
} from '@/modules/auth/components/RegistrationDialog/steps';

const steps = [
  { title: 'Email', description: 'Verify your email' },
  { title: 'Account', description: 'Create your account' },
  { title: 'Organization', description: 'Organization info' },
  { title: 'Use Case', description: 'Define use case' },
  { title: 'Authorization', description: 'Confirm authorization' },
  { title: 'Review', description: 'Review & submit' },
];

export const VerifierRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const {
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
  } = useRegistrationForm(1);

  // Fetch organization types on mount
  useEffect(() => {
    const fetchOrgTypes = async () => {
      try {
        const response = await registrationApi.getOrgTypes();
        if (response.success && response.data) {
          setOrgTypes(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch organization types:', error);
        setOrgTypesLoading(false);
      }
    };

    fetchOrgTypes();
  }, [setOrgTypes, setOrgTypesLoading]);

  const handleEmailVerified = (verifiedEmail: string) => {
    setVerificationEmail(verifiedEmail);
    updateAccountData({ email: verifiedEmail });
    setEmailVerified(true);
    setStep(2);
    showToast('✓ Email Verified', 'Great! Now let\'s create your account.');
  };

  const handleAccountCreation = async () => {
    setIsLoading(true);
    try {
      console.log('Account data being sent:', state.accountData);
      const data = await registrationHandlers.handleAccountCreation(state.accountData, 'verifier');
      setUserId(data.user_id);
      if (data.access_token) {
        localStorage.setItem('authToken', data.access_token);
      }
      setStep(3);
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
      setStep(4);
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
      setStep(5);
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
      setStep(6);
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
    if (state.step === 1) return; // Email verification handled by EmailVerificationStep
    else if (state.step === 2) await handleAccountCreation();
    else if (state.step === 3) await handleOrganizationDetails();
    else if (state.step === 4) await handleUseCaseSubmit();
    else if (state.step === 5) await handleAuthorizationConfirm();
    else if (state.step === 6) await handleApplicationSubmit();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-gray-900 font-poppins">Register as Verifier</h1>
          <p className="text-gray-600 font-roboto">Complete your organization registration for automated verification</p>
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
            <CardTitle className="font-poppins">{steps[state.step - 1].title}</CardTitle>
            <p className="text-sm text-gray-600 font-roboto mt-1">{steps[state.step - 1].description}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {state.step === 1 && (
              <EmailVerificationStep
                email={state.verificationEmail}
                onEmailChange={setVerificationEmail}
                onVerified={handleEmailVerified}
                isLoading={state.isLoading}
              />
            )}

            {state.step === 2 && (
              <AccountCreationStep
                data={state.accountData}
                onChange={updateAccountData}
                errors={{}}
              />
            )}

            {state.step === 3 && (
              <OrganizationDetailsStep
                data={state.orgData}
                onChange={updateOrgData}
                errors={{}}
                orgTypes={state.orgTypes}
                orgTypesLoading={state.orgTypesLoading}
              />
            )}

            {state.step === 4 && (
              <UseCaseStep
                data={state.useCaseData}
                onChange={updateUseCaseData}
              />
            )}

            {state.step === 5 && (
              <AuthorizationStep
                isAuthorized={state.isAuthorized}
                onChange={setIsAuthorized}
              />
            )}

            {state.step === 6 && (
              <ReviewStep organizationName={state.orgData.organization_name} />
            )}
          </CardContent>
        </Card>

        {/* Info Section */}
        {state.step === 1 && (
          <Card className="border-l-4 border-l-[#2EC4B6] bg-blue-50">
            <CardContent className="pt-6 flex gap-4">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-900 font-poppins mb-1">Verify Your Email</p>
                <p className="text-sm text-gray-600 font-roboto">
                  We need to verify your email address to ensure secure access to your account.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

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
              onClick={() => navigate('/auth/verifier-landing')}
              disabled={state.isLoading}
            >
              Cancel
            </Button>
            {state.step === 1 ? (
              // Step 1 (Email verification) - button handled by EmailVerificationStep's onVerified callback
              <Button
                disabled={true}
                className="bg-gray-300 cursor-not-allowed"
              >
                Verify Email First
              </Button>
            ) : state.step < 6 ? (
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
                disabled={state.isLoading}
                className="bg-[#009A44] hover:bg-[#007A35]"
              >
                {state.isLoading ? 'Submitting...' : 'Submit Application'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
