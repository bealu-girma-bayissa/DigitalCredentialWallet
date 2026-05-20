import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Loader } from 'lucide-react';

export interface EmailVerificationStepProps {
  email: string;
  onEmailChange: (email: string) => void;
  onVerified: (verifiedEmail: string) => void;
  isLoading?: boolean;
}

export const EmailVerificationStep: React.FC<EmailVerificationStepProps> = ({
  email,
  onEmailChange,
  onVerified,
  isLoading = false,
}) => {
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string>('');
  const [emailError, setEmailError] = useState<string>('');
  const [verifying, setVerifying] = useState(false);

  const validateEmail = (emailStr: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(emailStr);
  };

  const handleRequestOTP = async () => {
    setEmailError('');

    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    setVerifying(true);
    try {
      // Import registrationApi inline to avoid circular deps
      const { registrationApi } = await import('@/modules/auth/services/registration.api');
      const response = await registrationApi.requestEmailVerification(email);

      if (response.success) {
        setOtpSent(true);
        setOtp('');
      } else {
        setEmailError(response.error || 'Failed to send OTP');
      }
    } catch (error: any) {
      setEmailError(
        error.response?.data?.error || error.message || 'Failed to send OTP email'
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyOTP = async () => {
    setOtpError('');

    if (!otp.trim()) {
      setOtpError('OTP is required');
      return;
    }

    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setOtpError('OTP must be 6 digits');
      return;
    }

    setVerifying(true);
    try {
      const { registrationApi } = await import('@/modules/auth/services/registration.api');
      const response = await registrationApi.verifyEmail(email, otp);

      if (response.success) {
        onVerified(email);
      } else {
        setOtpError(
          response.error || 'Invalid OTP'
        );
        if (response.attempts_remaining !== undefined) {
          setOtpError(prev => `${prev} (${response.attempts_remaining} attempts left)`);
        }
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.message || 'Verification failed';
      setOtpError(errorMsg);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-3">
          <div className="bg-blue-100 p-3 rounded-full">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 font-poppins">Verify Your Email</h3>
        <p className="text-sm text-gray-600 font-roboto">
          We'll send you a verification code to confirm your email address
        </p>
      </div>

      {/* Email Input */}
      {!otpSent ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <Input
              type="email"
              placeholder="your@company.com"
              value={email}
              onChange={(e) => {
                onEmailChange(e.target.value);
                setEmailError('');
              }}
              disabled={verifying || isLoading}
              className={emailError ? 'border-red-500' : ''}
            />
            {emailError && (
              <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                ⚠ {emailError}
              </p>
            )}
          </div>

          <p className="text-xs text-gray-500 font-roboto">
            💡 Use your official organization email address
          </p>

          <Button
            onClick={handleRequestOTP}
            disabled={verifying || isLoading || !email.trim()}
            className="w-full bg-[#009A44] hover:bg-[#007A35]"
          >
            {verifying ? (
              <>
                <Loader size={16} className="mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              'Send Verification Code'
            )}
          </Button>
        </div>
      ) : (
        /* OTP Input */
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-900">
              A 6-digit code has been sent to <strong>{email}</strong>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Verification Code
            </label>
            <Input
              type="text"
              placeholder="000000"
              value={otp}
              onChange={(e) => {
                // Only allow digits, max 6 characters
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setOtp(value);
                setOtpError('');
              }}
              disabled={verifying || isLoading}
              maxLength={6}
              className={`text-center text-2xl tracking-widest font-mono ${
                otpError ? 'border-red-500' : ''
              }`}
            />
            {otpError && (
              <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                ⚠ {otpError}
              </p>
            )}
          </div>

          <p className="text-xs text-gray-500 font-roboto">
            Code expires in 10 minutes
          </p>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setOtpSent(false);
                setOtp('');
                setOtpError('');
              }}
              disabled={verifying || isLoading}
              className="flex-1"
            >
              Back
            </Button>
            <Button
              onClick={handleVerifyOTP}
              disabled={verifying || isLoading || otp.length !== 6}
              className="flex-1 bg-[#009A44] hover:bg-[#007A35]"
            >
              {verifying ? (
                <>
                  <Loader size={16} className="mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify Email'
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
