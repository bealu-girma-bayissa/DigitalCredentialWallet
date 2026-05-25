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
import { Landmark, Building2, User, ArrowRight, CheckCircle2, Lock, Zap, ShieldCheck } from 'lucide-react';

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

  React.useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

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

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    <div className="min-h-screen relative bg-[#131917] text-[#F0EDE5] font-sans">
      <div className="relative z-10">
        <Header onLoginClick={handleLoginClick} onRegisterClick={scrollToRoles} />
        <Hero onApplyClick={scrollToRoles} onLearnMoreClick={scrollToFeatures} />
        <Features />
        <Process />
        <Stats />

        {/* Role Selection Section */}
        <section id="role-selection" className="py-16 xs:py-20 sm:py-24 md:py-28 lg:py-32 bg-[#131917] relative overflow-hidden border-t border-[#D4A953]/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-[#D4A953]/5 via-transparent to-transparent pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-10 xs:mb-12 sm:mb-14 md:mb-18">
              <span className="text-xs xs:text-sm sm:text-base font-extrabold text-[#D4A953] uppercase tracking-widest inline-block mb-4">
                Get Started
              </span>
              <h2 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#F0EDE5] mb-5 xs:mb-6 leading-tight font-sans tracking-tight">
                Choose Your Path
              </h2>
              <p className="text-[#A1B0AA] max-w-3xl mx-auto text-sm xs:text-base sm:text-lg md:text-xl leading-relaxed px-1 font-sans font-medium">
                Whether you're a citizen managing your documents or an organization issuing credentials, 
                we have a secure solution designed for your needs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-5 sm:gap-6 md:gap-8">
              {/* Citizens Card */}
              <div className="group bg-[#1C2522] rounded-2xl xs:rounded-3xl p-6 xs:p-7 sm:p-9 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] transition-all duration-500 border border-[#D4A953]/20 hover:border-[#D4A953]/50 flex flex-col relative overflow-hidden hover:-translate-y-2 shadow-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-[#131917] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                <div className="relative z-10">
                  <div className="h-14 xs:h-16 sm:h-18 w-14 xs:w-16 sm:w-18 rounded-xl xs:rounded-2xl bg-[#131917] border border-[#D4A953]/30 flex items-center justify-center mb-5 xs:mb-6 sm:mb-7 group-hover:bg-[#D4A953] transition-all duration-500 shadow-lg group-hover:shadow-xl group-hover:scale-110 transform">
                    <User className="h-7 xs:h-8 sm:h-9 w-7 xs:w-8 sm:w-9 text-[#D4A953] group-hover:text-[#131917] transition-colors duration-500" />
                  </div>
                  <h3 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-[#F0EDE5] mb-3 xs:mb-4 font-sans">For Citizens</h3>
                  <p className="text-[#A1B0AA] mb-6 xs:mb-7 sm:mb-9 flex-grow text-sm xs:text-base sm:text-lg leading-relaxed font-sans">
                    Create your digital wallet to store and share educational certificates, licenses, 
                    and government documents securely. Perfect for students, professionals, and residents.
                  </p>
                  <Button 
                    onClick={openHolderRegistration} 
                    className="w-full bg-[#D4A953] hover:bg-[#C49A45] text-[#131917] font-bold py-4 xs:py-4.5 sm:py-5 rounded-xl xs:rounded-2xl flex items-center justify-center gap-2.5 text-sm xs:text-base sm:text-lg transition-all font-sans shadow-lg shadow-[#D4A953]/10 hover:shadow-xl hover:shadow-[#D4A953]/20 hover:scale-105 transform"
                  >
                    Create Digital Wallet <ArrowRight className="w-4.5 h-4.5 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                  </Button>
                </div>
              </div>

              {/* Institutions Card */}
              <div className="group bg-[#1C2522] rounded-2xl xs:rounded-3xl p-6 xs:p-7 sm:p-9 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] transition-all duration-500 border border-[#D4A953]/20 hover:border-[#D4A953]/50 flex flex-col relative overflow-hidden hover:-translate-y-2 shadow-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-[#131917] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                <div className="relative z-10">
                  <div className="h-14 xs:h-16 sm:h-18 w-14 xs:w-16 sm:w-18 rounded-xl xs:rounded-2xl bg-[#131917] border border-[#D4A953]/30 flex items-center justify-center mb-5 xs:mb-6 sm:mb-7 group-hover:bg-[#D4A953] transition-all duration-500 shadow-lg group-hover:shadow-xl group-hover:scale-110 transform">
                    <Building2 className="h-7 xs:h-8 sm:h-9 w-7 xs:w-8 sm:w-9 text-[#D4A953] group-hover:text-[#131917] transition-colors duration-500" />
                  </div>
                  <h3 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-[#F0EDE5] mb-3 xs:mb-4 font-sans">For Institutions</h3>
                  <p className="text-[#A1B0AA] mb-6 xs:mb-7 sm:mb-9 flex-grow text-sm xs:text-base sm:text-lg leading-relaxed font-sans">
                    Issue verifiable credentials for your students, employees, or members. 
                    Universities, government agencies, and professional bodies can register here.
                  </p>
                  <Button 
                    onClick={openIssuerRegistration} 
                    variant="outline" 
                    className="w-full border-2 border-[#D4A953]/50 text-[#D4A953] hover:bg-[#D4A953]/10 font-bold py-4 xs:py-4.5 sm:py-5 rounded-xl xs:rounded-2xl flex items-center justify-center gap-2.5 text-sm xs:text-base sm:text-lg transition-all font-sans hover:scale-105 transform shadow-md hover:shadow-lg bg-transparent"
                  >
                    Register Institution <ArrowRight className="w-4.5 h-4.5 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                  </Button>
                </div>
              </div>

              {/* Verifiers Card */}
              <div className="group bg-[#1C2522] rounded-2xl xs:rounded-3xl p-6 xs:p-7 sm:p-9 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] transition-all duration-500 border border-[#D4A953]/20 hover:border-[#D4A953]/50 flex flex-col sm:col-span-2 lg:col-span-1 relative overflow-hidden hover:-translate-y-2 shadow-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-[#131917] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                <div className="relative z-10">
                  <div className="h-14 xs:h-16 sm:h-18 w-14 xs:w-16 sm:w-18 rounded-xl xs:rounded-2xl bg-[#131917] border border-[#D4A953]/30 flex items-center justify-center mb-5 xs:mb-6 sm:mb-7 group-hover:bg-[#D4A953] transition-all duration-500 shadow-lg group-hover:shadow-xl group-hover:scale-110 transform">
                    <Landmark className="h-7 xs:h-8 sm:h-9 w-7 xs:w-8 sm:w-9 text-[#D4A953] group-hover:text-[#131917] transition-colors duration-500" />
                  </div>
                  <h3 className="text-xl xs:text-2xl sm:text-3xl font-extrabold text-[#F0EDE5] mb-3 xs:mb-4 font-sans">For Verifiers</h3>
                  <p className="text-[#A1B0AA] mb-6 xs:mb-7 sm:mb-9 flex-grow text-sm xs:text-base sm:text-lg leading-relaxed font-sans">
                    Verify credentials presented by individuals. Ideal for employers, banks, 
                    immigration services, and organizations requiring identity confirmation.
                  </p>
                  <Button 
                    onClick={openVerifierRegistration} 
                    variant="outline" 
                    className="w-full border-2 border-[#D4A953]/50 text-[#D4A953] hover:bg-[#D4A953]/10 font-bold py-4 xs:py-4.5 sm:py-5 rounded-xl xs:rounded-2xl flex items-center justify-center gap-2.5 text-sm xs:text-base sm:text-lg transition-all font-sans hover:scale-105 transform shadow-md hover:shadow-lg bg-transparent"
                  >
                    Register as Verifier <ArrowRight className="w-4.5 h-4.5 xs:w-5 xs:h-5 sm:w-6 sm:h-6" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Verify Credentials Hint Section */}
        <section id="verify-hint" className="py-8 sm:py-12 md:py-16 lg:py-20 bg-[#131917] border-t border-[#D4A953]/20">
          <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-10">
              
              <div className="w-32 h-32 sm:w-40 sm:h-40 shrink-0 hidden md:flex items-center justify-center relative">
                <div className="absolute inset-0 bg-[#D4A953]/10 rounded-full blur-2xl" />
                <div className="h-24 w-24 rounded-2xl bg-[#1C2522] flex items-center justify-center border border-[#D4A953]/20 shadow-xl animate-float relative z-10">
                  <ShieldCheck className="w-12 h-12 text-[#D4A953]" />
                </div>
              </div>

              <div className="flex-1 w-full text-center sm:text-left">
                <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#F0EDE5] mb-2 sm:mb-3 leading-tight font-sans">
                  Need to Verify Credentials?
                </h3>
                <p className="text-[#A1B0AA] text-sm sm:text-base md:text-lg mb-4 leading-relaxed font-sans">
                  Share verification links with anyone. They can instantly verify the authenticity of credentials 
                  without creating an account or logging in.
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 text-xs sm:text-sm text-[#A1B0AA]">
                  <span className="flex items-center gap-1.5 sm:gap-2 bg-[#1C2522] px-3 py-2 rounded-lg border border-[#D4A953]/20">
                    <CheckCircle2 className="w-4 h-4 text-[#D4A953] flex-shrink-0" />
                    <span className="font-medium font-sans text-[#F0EDE5]">No account</span>
                  </span>
                  <span className="flex items-center gap-1.5 sm:gap-2 bg-[#1C2522] px-3 py-2 rounded-lg border border-[#D4A953]/20">
                    <Lock className="w-4 h-4 text-[#D4A953] flex-shrink-0" />
                    <span className="font-medium font-sans text-[#F0EDE5]">Secure</span>
                  </span>
                  <span className="flex items-center gap-1.5 sm:gap-2 bg-[#1C2522] px-3 py-2 rounded-lg border border-[#D4A953]/20">
                    <Zap className="w-4 h-4 text-[#D4A953] flex-shrink-0" />
                    <span className="font-medium font-sans text-[#F0EDE5]">Instant</span>
                  </span>
                </div>
              </div>
              
              <div className="shrink-0 w-full sm:w-auto flex flex-col items-center gap-4">
                <Button
                  onClick={() => navigate('/verify')}
                  className="w-full sm:w-auto bg-[#D4A953] hover:bg-[#C49A45] text-[#131917] font-bold px-8 py-6 rounded-xl flex items-center justify-center gap-2 text-base transition-all duration-300 font-sans shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                  <span>Verify Now</span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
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
    </div>
  );
}
