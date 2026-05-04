import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/shared/components/landing/Header';
import { Hero } from '@/shared/components/landing/Hero';
import { Features } from '@/shared/components/landing/Features';
import { Process } from '@/shared/components/landing/Process';
import { Stats } from '@/shared/components/landing/Stats';
import { Footer } from '@/shared/components/landing/Footer';
import { LoginDialog } from '@/modules/auth/components/LoginDialog';
import { HolderRegistrationDialog } from '@/modules/auth/components/HolderRegistrationDialog';
import { IssuerRegistrationDialog } from '@/modules/auth/components/RegistrationDialog/IssuerRegistrationDialog';
import { VerifierRegistrationDialog } from '@/modules/auth/components/RegistrationDialog/VerifierRegistrationDialog';
import { useRegistration } from '@/modules/auth/hooks/useRegistration';
import { Button } from '@/components/ui/button';
import { Landmark, Building2, User, ArrowRight, CheckCircle2, Lock, Zap } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    showLoginDialog,
    setShowLoginDialog,
    showHolderRegistrationDialog,
    setShowHolderRegistrationDialog,
    showPassword,
    setShowPassword,
    isLoading,
    loginForm,
    handleLogin,
  } = useRegistration();

  const [showIssuerDialog, setShowIssuerDialog] = React.useState(false);
  const [showVerifierDialog, setShowVerifierDialog] = React.useState(false);

  React.useEffect(() => {
    if (searchParams.get('openLogin') === 'true') {
      setShowLoginDialog(true);
    }
  }, [searchParams, setShowLoginDialog]);

  const handleLoginClick = () => {
    setShowLoginDialog(true);
  };

  const scrollToRoles = () => {
    document.getElementById('role-selection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDownloadForm = () => {
    // Download form functionality if needed
  };

  const openIssuerRegistration = () => {
    setShowIssuerDialog(true);
  };

  const openVerifierRegistration = () => {
    setShowVerifierDialog(true);
  };

  const openHolderRegistration = () => {
    setShowHolderRegistrationDialog(true);
  };

  return (
    <div className="min-h-screen">
      <Header onLoginClick={handleLoginClick} onRegisterClick={scrollToRoles} />
      <Hero onApplyClick={scrollToRoles} onDownloadForm={handleDownloadForm} />
      <Features />
      <Process />
      <Stats />

      {/* Role Selection Section - Mobile-First Responsive */}
      <section id="role-selection" className="py-12 xs:py-16 sm:py-20 md:py-24 lg:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8">
          {/* Header - Responsive Text Sizing */}
          <div className="text-center mb-8 xs:mb-10 sm:mb-12 md:mb-16">
            <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#2EC4B6] uppercase tracking-widest inline-block">
              Get Started
            </span>
            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-4 leading-tight font-poppins">
              Choose Your Path
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-xs xs:text-sm sm:text-base md:text-lg leading-relaxed px-1 font-roboto">
              Whether you're a citizen managing your documents or an organization issuing credentials, 
              we have a secure solution designed for your needs.
            </p>
          </div>

          {/* Cards Grid - Mobile-First: 1 col → 2 cols (tablet) → 3 cols (desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-5 sm:gap-6 md:gap-8">
            {/* Citizens Card */}
            <div className="group bg-white rounded-xl xs:rounded-2xl p-4 xs:p-6 sm:p-8 hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-[#2EC4B6]/30 flex flex-col">
              <div className="h-12 xs:h-14 sm:h-16 w-12 xs:w-14 sm:w-16 rounded-lg xs:rounded-xl sm:rounded-2xl bg-[#2EC4B6]/10 flex items-center justify-center mb-4 xs:mb-5 sm:mb-6 group-hover:bg-[#2EC4B6] transition-colors duration-300">
                <User className="h-6 xs:h-7 sm:h-8 w-6 xs:w-7 sm:w-8 text-[#2EC4B6] group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-gray-900 mb-2 xs:mb-3 font-poppins">For Citizens</h3>
              <p className="text-gray-600 mb-4 xs:mb-6 sm:mb-8 flex-grow text-xs xs:text-sm sm:text-base leading-relaxed font-roboto">
                Create your digital wallet to store and share educational certificates, licenses, 
                and government documents securely. Perfect for students, professionals, and residents.
              </p>
              <Button 
                onClick={openHolderRegistration} 
                className="w-full bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white font-semibold py-3 xs:py-3.5 sm:py-4 rounded-lg xs:rounded-xl flex items-center justify-center gap-2 text-xs xs:text-sm sm:text-base transition-all font-poppins"
              >
                Create Digital Wallet <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>

            {/* Institutions Card */}
            <div className="group bg-white rounded-xl xs:rounded-2xl p-4 xs:p-6 sm:p-8 hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-blue-500/30 flex flex-col">
              <div className="h-12 xs:h-14 sm:h-16 w-12 xs:w-14 sm:w-16 rounded-lg xs:rounded-xl sm:rounded-2xl bg-blue-100 flex items-center justify-center mb-4 xs:mb-5 sm:mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                <Building2 className="h-6 xs:h-7 sm:h-8 w-6 xs:w-7 sm:w-8 text-blue-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-gray-900 mb-2 xs:mb-3 font-poppins">For Institutions</h3>
              <p className="text-gray-600 mb-4 xs:mb-6 sm:mb-8 flex-grow text-xs xs:text-sm sm:text-base leading-relaxed font-roboto">
                Issue verifiable credentials for your students, employees, or members. 
                Universities, government agencies, and professional bodies can register here.
              </p>
              <Button 
                onClick={openIssuerRegistration} 
                variant="outline" 
                className="w-full border-blue-300 text-blue-600 hover:bg-blue-50 font-semibold py-3 xs:py-3.5 sm:py-4 rounded-lg xs:rounded-xl flex items-center justify-center gap-2 text-xs xs:text-sm sm:text-base transition-all font-poppins"
              >
                Register Institution <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>

            {/* Verifiers Card */}
            <div className="group bg-white rounded-xl xs:rounded-2xl p-4 xs:p-6 sm:p-8 hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-purple-500/30 flex flex-col sm:col-span-2 lg:col-span-1">
              <div className="h-12 xs:h-14 sm:h-16 w-12 xs:w-14 sm:w-16 rounded-lg xs:rounded-xl sm:rounded-2xl bg-purple-100 flex items-center justify-center mb-4 xs:mb-5 sm:mb-6 group-hover:bg-purple-600 transition-colors duration-300">
                <Landmark className="h-6 xs:h-7 sm:h-8 w-6 xs:w-7 sm:w-8 text-purple-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-gray-900 mb-2 xs:mb-3 font-poppins">For Verifiers</h3>
              <p className="text-gray-600 mb-4 xs:mb-6 sm:mb-8 flex-grow text-xs xs:text-sm sm:text-base leading-relaxed font-roboto">
                Verify credentials presented by individuals. Ideal for employers, banks, 
                immigration services, and organizations requiring identity confirmation.
              </p>
              <Button 
                onClick={openVerifierRegistration} 
                variant="outline" 
                className="w-full border-purple-300 text-purple-600 hover:bg-purple-50 font-semibold py-3 xs:py-3.5 sm:py-4 rounded-lg xs:rounded-xl flex items-center justify-center gap-2 text-xs xs:text-sm sm:text-base transition-all font-poppins"
              >
                Register as Verifier <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Verify Credentials Hint Section */}
      <section id="verify-hint" className="py-8 sm:py-12 md:py-16 lg:py-20 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 sm:gap-6 md:gap-8">
            <div className="flex-1 w-full order-2 sm:order-1">
              <h3 className="text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-1.5 sm:mb-2 md:mb-3 leading-tight font-poppins">
                Need to Verify Credentials?
              </h3>
              <p className="text-gray-700 text-xs xs:text-sm sm:text-base md:text-lg mb-2 sm:mb-3 md:mb-4 leading-relaxed line-clamp-3 sm:line-clamp-none font-roboto">
                Share verification links with anyone. They can instantly verify the authenticity of credentials 
                without creating an account or logging in.
              </p>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-700 mt-2">
                <span className="flex items-center gap-1.5 sm:gap-2 bg-gray-100 px-2.5 py-1.5 rounded-lg w-max border border-gray-200">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2EC4B6] flex-shrink-0" />
                  <span className="font-medium">No account</span>
                </span>
                <span className="flex items-center gap-1.5 sm:gap-2 bg-gray-100 px-2.5 py-1.5 rounded-lg w-max border border-gray-200">
                  <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2EC4B6] flex-shrink-0" />
                  <span className="font-medium">Secure</span>
                </span>
                <span className="flex items-center gap-1.5 sm:gap-2 bg-gray-100 px-2.5 py-1.5 rounded-lg w-max border border-gray-200">
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2EC4B6] flex-shrink-0" />
                  <span className="font-medium">Instant</span>
                </span>
              </div>
            </div>
            <Button
              onClick={() => navigate('/verify')}
              className="w-full sm:w-auto bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] hover:from-[#1ABC9C] hover:to-[#0FA89A] active:from-[#0FA89A] active:to-[#0D9A8C] text-white font-semibold px-4 xs:px-5 sm:px-8 py-3 xs:py-3.5 sm:py-6 rounded-xl flex items-center justify-center sm:justify-start gap-1.5 xs:gap-2 text-xs xs:text-sm sm:text-base flex-shrink-0 order-1 sm:order-2 transition-all duration-200 font-poppins"
            >
              <span>Verify</span>
              <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>
      </section>

      <Footer />

      {/* Login Dialog */}
      <LoginDialog
        open={showLoginDialog}
        onOpenChange={setShowLoginDialog}
        form={loginForm}
        onSubmit={handleLogin}
        isLoading={isLoading}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
      />

      {/* Issuer Registration Dialog */}
      <IssuerRegistrationDialog
        open={showIssuerDialog}
        onOpenChange={setShowIssuerDialog}
      />

      {/* Verifier Registration Dialog */}
      <VerifierRegistrationDialog
        open={showVerifierDialog}
        onOpenChange={setShowVerifierDialog}
      />

      {/* Resident / Holder Registration Dialog */}
      <HolderRegistrationDialog
        open={showHolderRegistrationDialog}
        onOpenChange={setShowHolderRegistrationDialog}
        onSuccess={() => {
          setShowHolderRegistrationDialog(false);
          setShowLoginDialog(true);
        }}
      />
    </div>
  );
}
