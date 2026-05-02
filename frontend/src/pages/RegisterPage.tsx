import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegistration } from '@/modules/auth/hooks/useRegistration';
import { LoginDialog } from '@/modules/auth/components/LoginDialog';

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Registration</h1>
        <p className="text-gray-600 mb-6">Registration feature coming soon</p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-3 bg-[#009A44] text-white font-bold rounded hover:bg-[#007A34] transition"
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
        />
      )}
    </div>
  );
}
