import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/shared/components/landing/Header';
import { Hero } from '@/shared/components/landing/Hero';
import { Features } from '@/shared/components/landing/Features';
import { Process } from '@/shared/components/landing/Process';
import { Stats } from '@/shared/components/landing/Stats';
import { Footer } from '@/shared/components/landing/Footer';
import { LoginDialog } from '@/modules/auth/components/LoginDialog';
import { ForgotPasswordDialog } from '@/modules/auth/components/ForgotPasswordDialog';
import { ResetPasswordDialog } from '@/modules/auth/components/ResetPasswordDialog';
import { HolderRegistrationDialog } from '@/modules/auth/components/HolderRegistrationDialog';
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
  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = React.useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState("");

  React.useEffect(() => {
    if (searchParams.get('openLogin') === 'true') {
      setShowLoginDialog(true);
    }
  }, [searchParams, setShowLoginDialog]);

  const handleLoginClick = () => {
    setShowLoginDialog(true);
  };

  const handleForgotPassword = () => {
    setShowLoginDialog(false);
    setShowForgotPasswordDialog(true);
  };

  const handleCodeSent = (email: string) => {
    setResetEmail(email);
    setShowForgotPasswordDialog(false);
    setShowResetPasswordDialog(true);
  };

  const handleResetSuccess = () => {
    setShowResetPasswordDialog(false);
    setShowLoginDialog(true);
  };

  const scrollToRoles = () => {
    document.getElementById('role-selection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDownloadForm = () => {
    // Download form functionality if needed
  };

  const openIssuerRegistration = () => {
    navigate('/auth/issuer-register');
  };

  const openVerifierRegistration = () => {
    navigate('/auth/verifier-register');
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
      <section id="role-selection" className="py-16 xs:py-20 sm:py-24 md:py-28 lg:py-32 bg-gradient-to-b from-gray-50 via-white to-gray-50 relative overflow-hidden">
        {/* Modern gradient mesh background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-[#02B3E4]/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 relative z-10">
          {/* Header - Responsive Text Sizing */}
          <div className="text-center mb-10 xs:mb-12 sm:mb-14 md:mb-18">
            <span className="text-xs xs:text-sm sm:text-base font-extrabold text-[#02B3E4] uppercase tracking-widest inline-block mb-4">
              Get Started
            </span>
            <h2 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 mb-5 xs:mb-6 leading-tight font-poppins tracking-tight">
              Choose Your Path
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-sm xs:text-base sm:text-lg md:text-xl leading-relaxed px-1 font-roboto font-medium">
              Whether you're a citizen managing your documents or an organization issuing credentials, 
              we have a secure solution designed for your needs.
            </p>
          </div>

          {/* Cards Grid - Mobile-First: 1 col → 2 cols (tablet) → 3 cols (desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-5 sm:gap-6 md:gap-8">
            {/* Citizens Card */}
            <div className="group bg-white/90 backdrop-blur-sm rounded-2xl xs:rounded-3xl p-6 xs:p-7 sm:p-9 hover:shadow-2xl transition-all duration-500 border-2 border-gray-100 hover:border-[#02B3E4]/40 flex flex-col relative overflow-hidden hover:-translate-y-2">
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#02B3E4]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="h-14 xs:h-16 sm:h-18 w-14 xs:w-16 sm:w-18 rounded-xl xs:rounded-2xl bg-gradient-to-br from-[#02B3E4]/10 to-[#0050FF]/5 flex items-center justify-center mb-5 xs:mb-6 sm:mb-7 group-hover:from-[#02B3E4] group-hover:to-[#0050FF] transition-all duration-500 shadow-lg group-hover:shadow-xl group-hover:shadow-[#02B3E4]/30 group-hover:scale-110 transform">
                  <User className="h-7 xs:h-8 sm:h-9 w-7 xs:w-8 sm:w-9 text-[#02B3E4] group-hover:text-gray-900 transition-colors duration-500" />
                </div>
                <h3 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 xs:mb-4 font-poppins">For Citizens</h3>
                <p className="text-gray-600 mb-6 xs:mb-7 sm:mb-9 flex-grow text-sm xs:text-base sm:text-lg leading-relaxed font-roboto">
                  Create your digital wallet to store and share educational certificates, licenses, 
                  and government documents securely. Perfect for students, professionals, and residents.
                </p>
                <Button 
                  onClick={openHolderRegistration} 
                  className="w-full bg-gradient-to-r from-[#02B3E4] to-[#0050FF] hover:from-[#0050FF] hover:to-[#0038B3] text-gray-900 font-bold py-4 xs:py-4.5 sm:py-5 rounded-xl xs:rounded-2xl flex items-center justify-center gap-2.5 text-sm xs:text-base sm:text-lg transition-all font-poppins shadow-lg shadow-[#02B3E4]/30 hover:shadow-xl hover:shadow-[#02B3E4]/40 hover:scale-105 transform"
                >
                  Create Digital Wallet <ArrowRight className="w-4.5 h-4.5 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                </Button>
              </div>
            </div>

            {/* Institutions Card */}
            <div className="group bg-white/90 backdrop-blur-sm rounded-2xl xs:rounded-3xl p-6 xs:p-7 sm:p-9 hover:shadow-2xl transition-all duration-500 border-2 border-gray-100 hover:border-blue-400/40 flex flex-col relative overflow-hidden hover:-translate-y-2">
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="h-14 xs:h-16 sm:h-18 w-14 xs:w-16 sm:w-18 rounded-xl xs:rounded-2xl bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center mb-5 xs:mb-6 sm:mb-7 group-hover:from-blue-500 group-hover:to-blue-600 transition-all duration-500 shadow-lg group-hover:shadow-xl group-hover:shadow-blue-500/30 group-hover:scale-110 transform">
                  <Building2 className="h-7 xs:h-8 sm:h-9 w-7 xs:w-8 sm:w-9 text-blue-600 group-hover:text-gray-900 transition-colors duration-500" />
                </div>
                <h3 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 xs:mb-4 font-poppins">For Institutions</h3>
                <p className="text-gray-600 mb-6 xs:mb-7 sm:mb-9 flex-grow text-sm xs:text-base sm:text-lg leading-relaxed font-roboto">
                  Issue verifiable credentials for your students, employees, or members. 
                  Universities, government agencies, and professional bodies can register here.
                </p>
                <Button 
                  onClick={openIssuerRegistration} 
                  variant="outline" 
                  className="w-full border-2 border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-400 font-bold py-4 xs:py-4.5 sm:py-5 rounded-xl xs:rounded-2xl flex items-center justify-center gap-2.5 text-sm xs:text-base sm:text-lg transition-all font-poppins hover:scale-105 transform shadow-md hover:shadow-lg"
                >
                  Register Institution <ArrowRight className="w-4.5 h-4.5 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                </Button>
              </div>
            </div>

            {/* Verifiers Card */}
            <div className="group bg-white/90 backdrop-blur-sm rounded-2xl xs:rounded-3xl p-6 xs:p-7 sm:p-9 hover:shadow-2xl transition-all duration-500 border-2 border-gray-100 hover:border-purple-400/40 flex flex-col sm:col-span-2 lg:col-span-1 relative overflow-hidden hover:-translate-y-2">
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="h-14 xs:h-16 sm:h-18 w-14 xs:w-16 sm:w-18 rounded-xl xs:rounded-2xl bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center mb-5 xs:mb-6 sm:mb-7 group-hover:from-purple-500 group-hover:to-purple-600 transition-all duration-500 shadow-lg group-hover:shadow-xl group-hover:shadow-purple-500/30 group-hover:scale-110 transform">
                  <Landmark className="h-7 xs:h-8 sm:h-9 w-7 xs:w-8 sm:w-9 text-purple-600 group-hover:text-gray-900 transition-colors duration-500" />
                </div>
                <h3 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 xs:mb-4 font-poppins">For Verifiers</h3>
                <p className="text-gray-600 mb-6 xs:mb-7 sm:mb-9 flex-grow text-sm xs:text-base sm:text-lg leading-relaxed font-roboto">
                  Verify credentials presented by individuals. Ideal for employers, banks, 
                  immigration services, and organizations requiring identity confirmation.
                </p>
                <Button 
                  onClick={openVerifierRegistration} 
                  variant="outline" 
                  className="w-full border-2 border-purple-300 text-purple-600 hover:bg-purple-50 hover:border-purple-400 font-bold py-4 xs:py-4.5 sm:py-5 rounded-xl xs:rounded-2xl flex items-center justify-center gap-2.5 text-sm xs:text-base sm:text-lg transition-all font-poppins hover:scale-105 transform shadow-md hover:shadow-lg"
                >
                  Register as Verifier <ArrowRight className="w-4.5 h-4.5 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                </Button>
              </div>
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
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#02B3E4] flex-shrink-0" />
                  <span className="font-medium">No account</span>
                </span>
                <span className="flex items-center gap-1.5 sm:gap-2 bg-gray-100 px-2.5 py-1.5 rounded-lg w-max border border-gray-200">
                  <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#02B3E4] flex-shrink-0" />
                  <span className="font-medium">Secure</span>
                </span>
                <span className="flex items-center gap-1.5 sm:gap-2 bg-gray-100 px-2.5 py-1.5 rounded-lg w-max border border-gray-200">
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#02B3E4] flex-shrink-0" />
                  <span className="font-medium">Instant</span>
                </span>
              </div>
            </div>
            <Button
              onClick={() => navigate('/verify')}
              className="w-full sm:w-auto bg-gradient-to-r from-[#02B3E4] to-[#0050FF] hover:from-[#0050FF] hover:to-[#0038B3] active:from-[#0038B3] active:to-[#002B90] text-gray-900 font-semibold px-4 xs:px-5 sm:px-8 py-3 xs:py-3.5 sm:py-6 rounded-xl flex items-center justify-center sm:justify-start gap-1.5 xs:gap-2 text-xs xs:text-sm sm:text-base flex-shrink-0 order-1 sm:order-2 transition-all duration-200 font-poppins"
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
        onForgotPassword={handleForgotPassword}
      />

      {/* Forgot Password Dialog */}
      <ForgotPasswordDialog
        open={showForgotPasswordDialog}
        onOpenChange={setShowForgotPasswordDialog}
        onCodeSent={handleCodeSent}
      />

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        open={showResetPasswordDialog}
        onOpenChange={setShowResetPasswordDialog}
        email={resetEmail}
        onSuccess={handleResetSuccess}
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
