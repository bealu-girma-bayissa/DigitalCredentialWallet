/**
 * Verifier Registration Page - Modernized
 * 
 * Features:
 * - Choice between manual and automated verification
 * - Improved form layout and validation
 * - Better UX with helpful hints and tooltips
 * - Progress indicators
 * - Consistent design patterns
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { Mail, CheckCircle2, AlertCircle, ArrowRight, Eye, Zap, Info } from 'lucide-react';
import baseClient from '@/core/api/baseClient';

interface ValidationError {
  field: string;
  message: string;
}

export const VerifierRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [verificationChoice, setVerificationChoice] = useState<'manual' | 'automated' | null>(null);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  
  // Step 1: Account Creation
  const [accountData, setAccountData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    confirm_password: '',
    organization_role: 'Admin'
  });
  
  // Step 2: OTP Verification
  const [otpData, setOtpData] = useState({
    email_otp: '',
    phone_otp: ''
  });
  
  const [userId, setUserId] = useState<string>('');

  const handleManualVerification = () => {
    toast({
      title: 'Redirecting...',
      description: 'Taking you to the verification page'
    });
    setTimeout(() => {
      navigate('/verify');
    }, 1000);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): boolean => {
    return password.length >= 8;
  };

  const validateAccountData = (): boolean => {
    const newErrors: ValidationError[] = [];

    if (!accountData.full_name.trim()) {
      newErrors.push({ field: 'full_name', message: 'Full name is required' });
    }

    if (!accountData.email.trim()) {
      newErrors.push({ field: 'email', message: 'Email is required' });
    } else if (!validateEmail(accountData.email)) {
      newErrors.push({ field: 'email', message: 'Please enter a valid email address' });
    }

    if (!accountData.phone_number.trim()) {
      newErrors.push({ field: 'phone_number', message: 'Phone number is required' });
    }

    if (!accountData.password) {
      newErrors.push({ field: 'password', message: 'Password is required' });
    } else if (!validatePassword(accountData.password)) {
      newErrors.push({ field: 'password', message: 'Password must be at least 8 characters' });
    }

    if (accountData.password !== accountData.confirm_password) {
      newErrors.push({ field: 'confirm_password', message: 'Passwords do not match' });
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const getFieldError = (field: string): string | undefined => {
    return errors.find(e => e.field === field)?.message;
  };

  const handleAccountCreation = async () => {
    if (!validateAccountData()) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/organizations/register/account-creation/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registration_role: 'verifier',
          email: accountData.email,
          full_name: accountData.full_name,
          phone_number: accountData.phone_number,
          password: accountData.password,
          organization_role: accountData.organization_role
        })
      });

      const data = await response.json();
      if (data.success) {
        setUserId(data.data.user_id);
        setStep(2);
        setErrors([]);
        toast({
          title: '✓ Account Created',
          description: 'Welcome! OTP has been sent to your email and phone.'
        });
      } else {
        const errorMsg = data.error || data.message || 'Failed to create account';
        toast({
          title: 'Account Creation Failed',
          description: errorMsg,
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      toast({
        title: 'Connection Error',
        description: error.message || 'Failed to create account',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerification = async () => {
    if (!otpData.email_otp || !otpData.phone_otp) {
      toast({
        title: 'Missing OTP',
        description: 'Please enter both email and phone OTP',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/organizations/register/verify-otp/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          email_otp: otpData.email_otp,
          phone_otp: otpData.phone_otp
        })
      });

      const data = await response.json();
      if (data.success) {
        toast({
          title: '✓ OTP Verified',
          description: 'Your account is verified. Redirecting...'
        });
        setTimeout(() => {
          navigate('/verifier/dashboard');
        }, 1500);
      } else {
        toast({
          title: 'Verification Failed',
          description: data.error || 'Invalid OTP',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Connection Error',
        description: 'Failed to verify OTP',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Choice screen
  if (!verificationChoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <h1 className="text-4xl font-bold text-gray-900 font-poppins">Register as Verifier</h1>
            <p className="text-gray-600 font-roboto">Choose how you want to verify credentials</p>
          </div>

          {/* Choice Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Manual Verification */}
            <Card 
              className="border-2 border-gray-200 hover:border-[#2EC4B6] hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setVerificationChoice('manual')}
            >
              <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent">
                <CardTitle className="flex items-center gap-2 font-poppins">
                  <Eye className="w-6 h-6 text-blue-600" />
                  Manual Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600 font-roboto">Verify credentials without registration</p>
                <ul className="space-y-2 text-sm text-gray-600 font-roboto">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44]" />
                    No registration needed
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44]" />
                    Instant verification
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44]" />
                    No account required
                  </li>
                </ul>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-2 font-poppins">
                  Start Verification <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>

            {/* Full Registration */}
            <Card 
              className="border-2 border-gray-200 hover:border-[#2EC4B6] hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setVerificationChoice('automated')}
            >
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2 font-poppins">
                  <Zap className="w-6 h-6 text-[#009A44]" />
                  Full Registration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600 font-roboto">Register for API integration</p>
                <ul className="space-y-2 text-sm text-gray-600 font-roboto">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44]" />
                    Full registration
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44]" />
                    API access
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44]" />
                    Automated verification
                  </li>
                </ul>
                <Button className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2 font-poppins">
                  Register <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Info Section */}
          <Card className="border-l-4 border-l-[#2EC4B6] bg-blue-50">
            <CardContent className="pt-6 flex gap-4">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-900 font-poppins mb-1">Need Help?</p>
                <p className="text-sm text-gray-600 font-roboto">
                  Choose manual verification for quick credential checks, or register for full API access and automated verification workflows.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Manual verification redirect
  if (verificationChoice === 'manual') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-[#009A44] mx-auto" />
            <h2 className="text-2xl font-bold text-gray-900 font-poppins">Ready to Verify</h2>
            <p className="text-gray-600 font-roboto">Redirecting to verification page...</p>
            <Button
              onClick={handleManualVerification}
              className="w-full bg-[#009A44] hover:bg-[#007A35] font-poppins"
            >
              Go to Verification
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Registration flow
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-gray-900 font-poppins">Register as Verifier</h1>
          <p className="text-gray-600 font-roboto">Complete registration for verification</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-between items-center">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                s <= step ? 'bg-[#009A44] text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {s < step ? <CheckCircle2 className="w-6 h-6" /> : s}
              </div>
              {s < 2 && <div className={`flex-1 h-1 mx-2 transition-all ${s < step ? 'bg-[#009A44]' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Account Creation */}
        {step === 1 && (
          <Card className="border-l-4 border-l-[#009A44] shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-poppins">
                <Mail className="w-5 h-5 text-[#009A44]" />
                Account Creation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Full Name *</Label>
                <Input
                  placeholder="Your full name"
                  value={accountData.full_name}
                  onChange={(e) => setAccountData({...accountData, full_name: e.target.value})}
                  className={getFieldError('full_name') ? 'border-red-500' : ''}
                />
                {getFieldError('full_name') && (
                  <p className="text-sm text-red-600 font-roboto flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {getFieldError('full_name')}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Official Email *</Label>
                <Input
                  type="email"
                  placeholder="your@organization.com"
                  value={accountData.email}
                  onChange={(e) => setAccountData({...accountData, email: e.target.value})}
                  className={getFieldError('email') ? 'border-red-500' : ''}
                />
                {getFieldError('email') && (
                  <p className="text-sm text-red-600 font-roboto flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {getFieldError('email')}
                  </p>
                )}
                <p className="text-xs text-gray-500 font-roboto">Use your organization email address</p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Phone Number *</Label>
                <Input
                  placeholder="+1 (555) 000-0000"
                  value={accountData.phone_number}
                  onChange={(e) => setAccountData({...accountData, phone_number: e.target.value})}
                  className={getFieldError('phone_number') ? 'border-red-500' : ''}
                />
                {getFieldError('phone_number') && (
                  <p className="text-sm text-red-600 font-roboto flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {getFieldError('phone_number')}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Password *</Label>
                <Input
                  type="password"
                  placeholder="Enter secure password (min 8 characters)"
                  value={accountData.password}
                  onChange={(e) => setAccountData({...accountData, password: e.target.value})}
                  className={getFieldError('password') ? 'border-red-500' : ''}
                />
                {getFieldError('password') && (
                  <p className="text-sm text-red-600 font-roboto flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {getFieldError('password')}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Confirm Password *</Label>
                <Input
                  type="password"
                  placeholder="Confirm password"
                  value={accountData.confirm_password}
                  onChange={(e) => setAccountData({...accountData, confirm_password: e.target.value})}
                  className={getFieldError('confirm_password') ? 'border-red-500' : ''}
                />
                {getFieldError('confirm_password') && (
                  <p className="text-sm text-red-600 font-roboto flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {getFieldError('confirm_password')}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleAccountCreation}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2 font-poppins"
              >
                {isLoading ? 'Creating Account...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: OTP Verification */}
        {step === 2 && (
          <Card className="border-l-4 border-l-[#009A44] shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-poppins">
                <CheckCircle2 className="w-5 h-5 text-[#009A44]" />
                Verify OTP
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Info Box */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-blue-900 font-semibold font-poppins">OTP Sent</p>
                  <p className="text-sm text-blue-800 font-roboto">Check your email and phone for 6-digit codes</p>
                </div>
              </div>

              {/* Email OTP */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Email OTP *</Label>
                <Input
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  value={otpData.email_otp}
                  onChange={(e) => setOtpData({...otpData, email_otp: e.target.value.replace(/\D/g, '')})}
                  className="text-center text-lg tracking-widest"
                />
              </div>

              {/* Phone OTP */}
              <div className="space-y-2">
                <Label className="font-semibold font-poppins">Phone OTP *</Label>
                <Input
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  value={otpData.phone_otp}
                  onChange={(e) => setOtpData({...otpData, phone_otp: e.target.value.replace(/\D/g, '')})}
                  className="text-center text-lg tracking-widest"
                />
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleOTPVerification}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2 font-poppins"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'} <ArrowRight className="w-4 h-4" />
              </Button>

              {/* Back Button */}
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="w-full font-poppins"
              >
                Back
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
