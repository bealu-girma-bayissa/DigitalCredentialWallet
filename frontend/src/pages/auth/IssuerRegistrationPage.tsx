import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  ChevronRight, ChevronLeft, Check, ArrowLeft, ShieldCheck,
  Building2, User, Briefcase, ClipboardList, ShieldAlert, FileUp, Search
} from 'lucide-react';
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
import { Footer } from '@/shared/components/landing/Footer';

const steps = [
  { title: 'Account', description: 'Create your account', icon: User },
  { title: 'Organization', description: 'Organization info', icon: Building2 },
  { title: 'Use Case', description: 'Define use case', icon: ClipboardList },
  { title: 'Authorization', description: 'Confirm authorization', icon: ShieldAlert },
  { title: 'Documents', description: 'Upload documents', icon: FileUp },
  { title: 'Review', description: 'Review & submit', icon: Search },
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

  const currentStep = steps[Math.min(state.step - 1, steps.length - 1)];
  const CurrentStepIcon = currentStep.icon;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F5F0] via-[#F0EDE5] to-[#E8E4DB]">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#D4A953]/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Brand */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <img
                src="/ethiologo.png"
                alt="Logo"
                className="h-10 w-10 rounded-xl object-contain shadow-sm"
              />
              <div className="text-left">
                <h1 className="text-lg font-bold text-[#1A2820] leading-none">National Digital Wallet</h1>
                <p className="text-xs font-semibold text-[#D4A953] uppercase tracking-wider">Ethiopia</p>
              </div>
            </button>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="/" className="text-sm font-medium text-[#4A5351] hover:text-[#D4A953] transition-colors">
                Home
              </a>
              <a href="/auth/issuer-landing" className="text-sm font-medium text-[#4A5351] hover:text-[#D4A953] transition-colors">
                Why Register?
              </a>
              <Link to="/support" className="text-sm font-medium text-[#4A5351] hover:text-[#D4A953] transition-colors">
                Support
              </Link>
            </nav>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={() => navigate('/?openLogin=true')}
                className="text-[#4A5351] hover:text-[#D4A953] hover:bg-[#D4A953]/10"
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/')}
                className="border-[#D4A953]/40 text-[#4A5351] hover:border-[#D4A953] hover:text-[#D4A953]"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Page Header */}
        <div className="text-center mb-8 lg:mb-10">
          <div className="inline-flex items-center gap-2 bg-[#009A44]/10 px-4 py-2 rounded-full mb-4 border border-[#009A44]/20">
            <Building2 className="w-4 h-4 text-[#009A44]" />
            <span className="text-sm font-semibold text-[#009A44]">Issuer Registration</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1A2820] mb-3">
            Register Your Organization
          </h1>
          <p className="text-base text-[#4A5351] max-w-xl mx-auto">
            Join trusted institutions issuing verified digital credentials across Ethiopia
          </p>
        </div>

        {/* ===== STEP INDICATOR ===== */}
        <div className="mb-8 lg:mb-10">
          <div className="bg-white rounded-2xl shadow-md border border-[#E2DDD4] p-4 lg:p-5">
            <div className="flex items-center justify-between">
              {steps.map((step, idx) => {
                const isCompleted = idx + 1 < state.step;
                const isCurrent = idx + 1 === state.step;
                const StepIcon = step.icon;

                return (
                  <div key={idx} className="flex items-center flex-1 last:flex-none">
                    {/* Step Circle */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`
                          w-10 h-10 lg:w-11 lg:h-11 rounded-full flex items-center justify-center 
                          font-bold text-sm transition-all duration-300 shadow-sm
                          ${isCompleted
                            ? 'bg-[#009A44] text-white shadow-[#009A44]/30'
                            : isCurrent
                              ? 'bg-[#D4A953] text-white shadow-lg shadow-[#D4A953]/40 scale-110 ring-4 ring-[#D4A953]/20'
                              : 'bg-[#F4F0EA] text-[#9CA3AF] border border-[#E2DDD4]'
                          }
                        `}
                      >
                        {isCompleted ? (
                          <Check size={18} />
                        ) : (
                          <StepIcon size={17} />
                        )}
                      </div>
                      {/* Step Label - Desktop */}
                      <div className="hidden lg:block mt-2.5 text-center">
                        <p className={`text-xs font-bold ${isCurrent ? 'text-[#D4A953]' : isCompleted ? 'text-[#009A44]' : 'text-[#9CA3AF]'}`}>
                          {step.title}
                        </p>
                        <p className="text-[10px] text-[#9CA3AF] mt-0.5">{step.description}</p>
                      </div>
                    </div>

                    {/* Connector Line */}
                    {idx < steps.length - 1 && (
                      <div className="flex-1 h-0.5 mx-2 lg:mx-3 rounded-full overflow-hidden bg-[#E2DDD4]">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${
                            idx + 1 < state.step ? 'bg-[#009A44]' : 'bg-transparent'
                          }`}
                          style={{ width: idx + 1 < state.step ? '100%' : '0%' }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Mobile: current step name */}
            <div className="lg:hidden mt-3 pt-3 border-t border-[#E2DDD4] text-center">
              <p className="text-sm font-bold text-[#1A2820]">
                Step {state.step}: {currentStep.title}
              </p>
              <p className="text-xs text-[#9CA3AF]">{currentStep.description}</p>
            </div>
          </div>
        </div>

        {/* ===== FORM CARD ===== */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#E2DDD4] overflow-hidden mb-6">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-[#D4A953]/10 via-[#D4A953]/5 to-transparent border-b border-[#E2DDD4] p-5 lg:p-7">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-[#D4A953]/15 rounded-xl flex items-center justify-center">
                <CurrentStepIcon size={20} className="text-[#D4A953]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#1A2820]">
                  {currentStep.title}
                </h2>
                <p className="text-sm text-[#7A8580] mt-0.5">
                  {currentStep.description}
                </p>
              </div>
              <div className="ml-auto hidden sm:block">
                <span className="text-xs font-bold text-[#D4A953] bg-[#D4A953]/10 px-3 py-1.5 rounded-full">
                  {state.step} of {steps.length}
                </span>
              </div>
            </div>
          </div>

          {/* Card Content — light background for visible inputs */}
          <div className="p-5 lg:p-8 bg-[#FAFAF7]">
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
          </div>
        </div>

        {/* ===== NAVIGATION BUTTONS ===== */}
        <div className="flex items-center justify-between gap-4 bg-white rounded-xl border border-[#E2DDD4] p-4 shadow-sm">
          <div>
            {state.step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(state.step - 1)}
                disabled={state.isLoading}
                className="border-[#D6CFC4] text-[#4A5351] hover:border-[#D4A953] hover:text-[#D4A953] px-5"
              >
                <ChevronLeft size={18} className="mr-1" /> Back
              </Button>
            )}
            {state.step === 1 && (
              <Button
                variant="ghost"
                onClick={() => navigate('/auth/issuer-landing')}
                disabled={state.isLoading}
                className="text-[#4A5351] hover:text-[#1A2820]"
              >
                <ArrowLeft size={18} className="mr-1" /> Back to Landing
              </Button>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                if (window.confirm('Are you sure you want to cancel registration?')) {
                  navigate('/auth/issuer-landing');
                }
              }}
              disabled={state.isLoading}
              className="text-[#9CA3AF] hover:text-red-500"
            >
              Cancel
            </Button>
            {state.step < 6 ? (
              <Button
                onClick={handleContinue}
                disabled={state.isLoading}
                className="bg-[#D4A953] hover:bg-[#C49A45] text-white font-semibold px-7 py-5 text-base shadow-md shadow-[#D4A953]/25 hover:shadow-lg hover:shadow-[#D4A953]/30 transition-all duration-300"
              >
                {state.isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Continue <ChevronRight size={18} />
                  </span>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleContinue}
                disabled={state.isLoading}
                className="bg-[#009A44] hover:bg-[#007A34] text-white font-semibold px-7 py-5 text-base shadow-md shadow-[#009A44]/25 hover:shadow-lg transition-all duration-300"
              >
                {state.isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  '✓ Submit Application'
                )}
              </Button>
            )}
          </div>
        </div>
      </main>

      {/* ===== FOOTER ===== */}
      <Footer />
    </div>
  );
};