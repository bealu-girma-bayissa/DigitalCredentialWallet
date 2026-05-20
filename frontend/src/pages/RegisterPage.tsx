import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegistration } from '@/modules/auth/hooks/useRegistration';
import { LoginDialog } from '@/modules/auth/components/LoginDialog';
import { ForgotPasswordDialog } from '@/modules/auth/components/ForgotPasswordDialog';
import { ResetPasswordDialog } from '@/modules/auth/components/ResetPasswordDialog';

export default function RegisterPage() {
  const navigate = useNavigate();
  const {
    showLoginDialog,
    setShowLoginDialog,
    showPassword,
    setShowPassword,
    isLoading,
    loginForm,
    handleLogin,
  } = useRegistration();

  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = React.useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState("");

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Registration</h1>
        <p className="text-gray-600 mb-6">Registration feature coming soon</p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-3 bg-[#009A44] text-gray-900 font-bold rounded hover:bg-[#007A34] transition"
        >
          Go to Login
        </button>
      </div>

      {showLoginDialog && (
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
      )}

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
    </div>
  );
}
