import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft, Check, ArrowLeft, ShieldCheck, Building2 } from 'lucide-react';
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
  { title: 'Account', description: 'Create your account', icon: '👤' },
  { title: 'Organization', description: 'Organization info', icon: '🏢' },
  { title: 'Use Case', description: 'Define use case', icon: '📋' },
  { title: 'Authorization', description: 'Confirm authorization', icon: '✅' },
  { title: 'Documents', description: 'Upload documents', icon: '📄' },
  { title: 'Review', description: 'Review & submit', icon: '🔍' },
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-[#009A44]/5">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Brand */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <div className="h-10 w-10 bg-gradient-to-br from-[#009A44] to-[#007A35] rounded-xl flex items-center justify-center shadow-lg shadow-[#009A44]/20 group-hover:shadow-xl group-hover:shadow-[#009A44]/30 transition-all duration-300">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h1 className="text-lg font-bold text-gray-900 leading-none">Digital Wallet</h1>
                <p className="text-xs font-semibold text-[#009A44] uppercase tracking-wider">Ethiopia</p>
              </div>
            </button>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <a
                href="/"
                className="text-sm font-medium text-gray-600 hover:text-[#009A44] transition-colors"
              >
                Home
              </a>
              <a
                href="/auth/issuer-landing"
                className="text-sm font-medium text-gray-600 hover:text-[#009A44] transition-colors"
              >
                Why Register?
              </a>
              <a
                href="#contact"
                className="text-sm font-medium text-gray-600 hover:text-[#009A44] transition-colors"
              >
                Support
              </a>
            </nav>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={() => navigate('/?openLogin=true')}
                className="text-gray-700 hover:text-[#009A44] hover:bg-[#009A44]/5"
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/')}
                className="border-gray-300 hover:border-[#009A44] hover:text-[#009A44]"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Page Header */}
        <div className="text-center mb-10 lg:mb-14">
          <div className="inline-flex items-center gap-2 bg-[#009A44]/10 px-4 py-2 rounded-full mb-4">
            <Building2 className="w-4 h-4 text-[#009A44]" />
            <span className="text-sm font-semibold text-[#009A44]">Issuer Registration</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 font-poppins">
            Register Your Organization
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-roboto">
            Join trusted institutions issuing verified digital credentials across Ethiopia
          </p>
        </div>

        {/* ===== ENHANCED STEP INDICATOR ===== */}
        <div className="mb-10 lg:mb-14">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 lg:p-6">
            <div className="flex items-center justify-between">
              {steps.map((step, idx) => {
                const isCompleted = idx + 1 < state.step;
                const isCurrent = idx + 1 === state.step;
                const isPending = idx + 1 > state.step;

                return (
                  <div key={idx} className="flex items-center flex-1 last:flex-none">
                    {/* Step Circle */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`
                          w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center 
                          font-bold text-sm lg:text-base transition-all duration-300
                          ${isCompleted 
                            ? 'bg-[#009A44] text-white shadow-lg shadow-[#009A44]/30' 
                            : isCurrent 
                              ? 'bg-[#009A44] text-white shadow-xl shadow-[#009A44]/40 scale-110' 
                              : 'bg-gray-200 text-gray-500'
                          }
                        `}
                      >
                        {isCompleted ? (
                          <Check size={18} className="lg:w-5 lg:h-5" />
                        ) : (
                          <span>{step.icon}</span>
                        )}
                      </div>
                      {/* Step Label - Desktop */}
                      <div className="hidden lg:block mt-3 text-center">
                        <p className={`text-sm font-semibold ${isCurrent ? 'text-[#009A44]' : isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                          {step.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                      </div>
                    </div>

                    {/* Connector Line */}
                    {idx < steps.length - 1 && (
                      <div className="flex-1 h-1 mx-2 lg:mx-4 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            idx + 1 < state.step ? 'bg-[#009A44]' : 'bg-gray-200'
                          }`}
                          style={{ width: idx + 1 < state.step ? '100%' : '0%' }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===== FORM CARD ===== */}
        <Card className="border-0 shadow-xl rounded-2xl overflow-hidden mb-8">
          {/* Card Header with Gradient */}
          <div className="bg-gradient-to-r from-[#009A44] to-[#007A35] p-6 lg:p-8">
            <CardHeader className="p-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <span className="text-2xl">
                    {steps[Math.min(state.step - 1, steps.length - 1)].icon}
                  </span>
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-white font-poppins">
                    {steps[Math.min(state.step - 1, steps.length - 1)].title}
                  </CardTitle>
                  <p className="text-white/80 text-sm mt-1 font-roboto">
                    {steps[Math.min(state.step - 1, steps.length - 1)].description}
                  </p>
                </div>
              </div>
            </CardHeader>
          </div>

          {/* Card Content */}
          <CardContent className="p-6 lg:p-10 space-y-6 bg-white">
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

        {/* ===== NAVIGATION BUTTONS ===== */}
        <div className="flex items-center justify-between gap-4">
          <div>
            {state.step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(state.step - 1)}
                disabled={state.isLoading}
                className="border-gray-300 hover:border-[#009A44] hover:text-[#009A44] px-6"
              >
                <ChevronLeft size={18} className="mr-1" /> Back
              </Button>
            )}
            {state.step === 1 && (
              <Button
                variant="ghost"
                onClick={() => navigate('/auth/issuer-landing')}
                disabled={state.isLoading}
                className="text-gray-600 hover:text-[#009A44]"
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
              className="text-gray-600 hover:text-red-600"
            >
              Cancel
            </Button>
            {state.step < 6 ? (
              <Button
                onClick={handleContinue}
                disabled={state.isLoading}
                className="bg-gradient-to-r from-[#009A44] to-[#007A35] hover:from-[#007A35] hover:to-[#006A25] text-white font-semibold px-8 py-6 text-lg shadow-lg shadow-[#009A44]/30 hover:shadow-xl hover:shadow-[#009A44]/40 transition-all duration-300"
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
                className="bg-gradient-to-r from-[#009A44] to-[#007A35] hover:from-[#007A35] hover:to-[#006A25] text-white font-semibold px-8 py-6 text-lg shadow-lg shadow-[#009A44]/30 hover:shadow-xl hover:shadow-[#009A44]/40 transition-all duration-300"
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
                  'Submit Application'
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