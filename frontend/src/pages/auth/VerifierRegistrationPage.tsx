/**
 * Verifier Registration Page
 * 
 * Verifier onboarding with two options:
 * 1. Manual Verification (no registration needed)
 * 2. Automated Verification (full registration)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { Building2, Mail, Phone, Lock, FileText, CheckCircle2, AlertCircle, ArrowRight, Upload, Eye, Zap } from 'lucide-react';
import baseClient from '@/core/api/baseClient';

export const VerifierRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [verificationChoice, setVerificationChoice] = useState<'manual' | 'automated' | null>(null);
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [orgTypes, setOrgTypes] = useState<Array<{id: string; name: string; description: string}>>([]);
  const [orgTypesLoading, setOrgTypesLoading] = useState(true);
  
  // Fetch organization types on mount
  useEffect(() => {
    const fetchOrgTypes = async () => {
      try {
        const response = await baseClient.get('/organizations/register/types/');
        if (response.data.success && response.data.data) {
          setOrgTypes(response.data.data);
          if (response.data.data.length > 0) {
            setOrgData(prev => ({...prev, organization_type: response.data.data[0].id}));
          }
        }
      } catch (error) {
        console.error('Failed to fetch organization types:', error);
      } finally {
        setOrgTypesLoading(false);
      }
    };
    
    fetchOrgTypes();
  }, []);
  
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
  
  // Step 3: Organization Details
  const [orgData, setOrgData] = useState({
    organization_name: '',
    organization_type: '',
    official_email: '',
    official_phone: '',
    country: '',
    city: '',
    address: '',
    website_url: '',
    registration_number: ''
  });
  
  // Step 4: Use Case
  const [useCaseData, setUseCaseData] = useState({
    use_case_description: '',
    volume_per_month: ''
  });
  
  // Step 5: Authorization
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  const [userId, setUserId] = useState<string>('');
  const [organizationId, setOrganizationId] = useState<string>('');

  const handleManualVerification = () => {
    toast({
      title: 'Manual Verification',
      description: 'Redirecting to verification page...'
    });
    setTimeout(() => {
      navigate('/verify');
    }, 1500);
  };

  const handleAccountCreation = async () => {
    if (!accountData.email || !accountData.full_name || !accountData.phone_number || !accountData.password) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill all required fields',
        variant: 'destructive'
      });
      return;
    }

    if (accountData.password !== accountData.confirm_password) {
      toast({
        title: 'Password Mismatch',
        description: 'Passwords do not match',
        variant: 'destructive'
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(accountData.email)) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address',
        variant: 'destructive'
      });
      return;
    }

    const publicDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com'];
    const emailDomain = accountData.email.split('@')[1];
    if (publicDomains.includes(emailDomain)) {
      toast({
        title: 'Invalid Email Domain',
        description: 'Please use your official organization email address',
        variant: 'destructive'
      });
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
        toast({
          title: 'Success',
          description: 'Account created. OTP sent to email and phone.'
        });
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to create account',
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create account',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!verificationChoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-4xl font-bold text-gray-900">Register as Verifier</h1>
            <p className="text-gray-600">Choose how you want to verify credentials</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-2 border-gray-200 hover:border-[#009A44] hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setVerificationChoice('manual')}>
              <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-6 h-6 text-blue-600" />
                  Manual Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">Verify credentials without registration</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    No registration needed
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Instant verification
                  </li>
                </ul>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
                  Start Verification <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-200 hover:border-[#009A44] hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setVerificationChoice('automated')}>
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-[#009A44]" />
                  Full Registration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">Register for API integration</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Full registration
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    API access
                  </li>
                </ul>
                <Button className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2">
                  Register <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (verificationChoice === 'manual') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto" />
            <h2 className="text-2xl font-bold text-gray-900">Ready to Verify</h2>
            <p className="text-gray-600">Redirecting to verification page...</p>
            <Button
              onClick={handleManualVerification}
              className="w-full bg-[#009A44] hover:bg-[#007A35]"
            >
              Go to Verification
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-gray-900">Register as Verifier</h1>
          <p className="text-gray-600">Complete registration for verification</p>
        </div>

        {step === 1 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#009A44]" />
                Account Creation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input
                  placeholder="Your full name"
                  value={accountData.full_name}
                  onChange={(e) => setAccountData({...accountData, full_name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Official Email *</Label>
                <Input
                  type="email"
                  placeholder="your@organization.com"
                  value={accountData.email}
                  onChange={(e) => setAccountData({...accountData, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone Number *</Label>
                <Input
                  placeholder="+1 (555) 000-0000"
                  value={accountData.phone_number}
                  onChange={(e) => setAccountData({...accountData, phone_number: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Password *</Label>
                <Input
                  type="password"
                  placeholder="Enter secure password"
                  value={accountData.password}
                  onChange={(e) => setAccountData({...accountData, password: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Confirm Password *</Label>
                <Input
                  type="password"
                  placeholder="Confirm password"
                  value={accountData.confirm_password}
                  onChange={(e) => setAccountData({...accountData, confirm_password: e.target.value})}
                />
              </div>
              <Button
                onClick={handleAccountCreation}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2"
              >
                {isLoading ? 'Creating...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
