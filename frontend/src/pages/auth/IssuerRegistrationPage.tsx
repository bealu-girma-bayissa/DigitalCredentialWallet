/**
 * Issuer Registration Page - Redesigned
 * 
 * Integrated registration flow with better UX
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { Building2, Mail, FileText, CheckCircle2, ArrowRight, Upload, AlertCircle } from 'lucide-react';
import baseClient from '@/core/api/baseClient';

export const IssuerRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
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
    document_types: [] as string[],
    volume_per_month: ''
  });
  
  // Step 5: Authorization
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  const [userId, setUserId] = useState<string>('');
  const [organizationId, setOrganizationId] = useState<string>('');

  // Step 6: Document Upload
  const [uploadedDocuments, setUploadedDocuments] = useState<{[key: string]: boolean}>({
    business_license: false,
    authorization_letter: false,
    registration_certificate: false
  });

  const handleAccountCreation = async () => {
    // Validation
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

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(accountData.email)) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address',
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
          registration_role: 'issuer',
          email: accountData.email,
          full_name: accountData.full_name,
          phone_number: accountData.phone_number,
          password: accountData.password,
          organization_role: accountData.organization_role
        })
      });

      const data = await response.json();
      console.log('Account creation response:', data);
      
      if (data.success) {
        setUserId(data.data.user_id);
        setStep(2);
        toast({
          title: '✓ Account Created',
          description: 'Welcome! Let\'s set up your organization.'
        });
      } else {
        const errorMsg = data.error || data.message || 'Failed to create account';
        console.error('Account creation error:', errorMsg);
        toast({
          title: 'Account Creation Failed',
          description: errorMsg,
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Account creation exception:', error);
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
        setStep(3);
        toast({
          title: '✓ OTP Verified',
          description: 'Your account is verified. Let\'s continue.'
        });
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

  const handleOrganizationDetails = async () => {
    if (!orgData.organization_name || !orgData.official_email || !orgData.country) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill all required fields',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/organizations/register/organization-details/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          user_id: userId,
          ...orgData
        })
      });

      const data = await response.json();
      if (data.success) {
        setOrganizationId(data.data.organization_id);
        setStep(4);
        toast({
          title: '✓ Organization Saved',
          description: 'Great! Now tell us about your use case.'
        });
      } else {
        toast({
          title: 'Save Failed',
          description: data.error || 'Failed to save organization details',
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Organization details error:', error);
      toast({
        title: 'Connection Error',
        description: error.message || 'Failed to save organization details',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseCaseSubmit = async () => {
    if (!useCaseData.use_case_description) {
      toast({
        title: 'Missing Use Case',
        description: 'Please describe your use case',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/organizations/register/use-case/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          user_id: userId,
          organization_id: organizationId,
          ...useCaseData
        })
      });

      const data = await response.json();
      if (data.success) {
        setStep(5);
        toast({
          title: '✓ Use Case Saved',
          description: 'Perfect! Now let\'s confirm your authorization.'
        });
      } else {
        toast({
          title: 'Save Failed',
          description: data.error || 'Failed to save use case',
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Use case error:', error);
      toast({
        title: 'Connection Error',
        description: error.message || 'Failed to save use case',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthorizationConfirm = async () => {
    if (!isAuthorized) {
      toast({
        title: 'Authorization Required',
        description: 'Please confirm you are authorized',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/organizations/register/authorization/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          user_id: userId,
          organization_id: organizationId,
          is_authorized_representative: isAuthorized,
          organization_role: accountData.organization_role
        })
      });

      const data = await response.json();
      if (data.success) {
        setStep(6);
        toast({
          title: '✓ Authorization Confirmed',
          description: 'You\'re authorized! Let\'s upload your documents.'
        });
      } else {
        toast({
          title: 'Confirmation Failed',
          description: data.error || 'Failed to confirm authorization',
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Authorization error:', error);
      toast({
        title: 'Connection Error',
        description: error.message || 'Failed to confirm authorization',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentUpload = async (file: File, docType: string) => {
    const formData = new FormData();
    formData.append('user_id', userId);
    formData.append('organization_id', organizationId);
    formData.append('document_type', docType);
    formData.append('file', file);

    try {
      const response = await fetch('/api/organizations/register/upload-document/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        setUploadedDocuments(prev => ({...prev, [docType]: true}));
        toast({
          title: 'Success',
          description: `${docType.replace(/_/g, ' ')} uploaded successfully`
        });
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to upload document',
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Document upload error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to upload document',
        variant: 'destructive'
      });
    }
  };

  const handleApplicationSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/organizations/register/submit-application/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          user_id: userId,
          organization_id: organizationId
        })
      });

      const data = await response.json();
      if (data.success) {
        setStep(7);
        toast({
          title: '✓ Application Submitted',
          description: 'Your application has been submitted successfully! Our team will review it soon.'
        });
      } else {
        toast({
          title: 'Submission Failed',
          description: data.error || 'Failed to submit application',
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Application submit error:', error);
      toast({
        title: 'Connection Error',
        description: error.message || 'Failed to submit application',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-gray-900">Register as Issuer</h1>
          <p className="text-gray-600">Organizations can issue verified digital documents</p>
        </div>

        {/* Progress */}
        <div className="flex justify-between items-center">
          {[1, 2, 3, 4, 5, 6, 7].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                s <= step ? 'bg-[#009A44] text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {s < step ? <CheckCircle2 className="w-6 h-6" /> : s}
              </div>
              {s < 7 && <div className={`w-12 h-1 ${s < step ? 'bg-[#009A44]' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Account Creation */}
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
                <p className="text-xs text-gray-500">Must be official organization email (not gmail, yahoo, etc.)</p>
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
                <Label>Organization Role *</Label>
                <select
                  value={accountData.organization_role}
                  onChange={(e) => setAccountData({...accountData, organization_role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option>Admin</option>
                  <option>Tech Lead</option>
                  <option>Manager</option>
                </select>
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

        {/* Step 2: OTP Verification */}
        {step === 2 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#009A44]" />
                Verify OTP
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">OTP has been sent to your email and phone</p>
              </div>
              <div className="space-y-2">
                <Label>Email OTP *</Label>
                <Input
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  value={otpData.email_otp}
                  onChange={(e) => setOtpData({...otpData, email_otp: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone OTP *</Label>
                <Input
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  value={otpData.phone_otp}
                  onChange={(e) => setOtpData({...otpData, phone_otp: e.target.value})}
                />
              </div>
              <Button
                onClick={handleOTPVerification}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'} <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Organization Details */}
        {step === 3 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#009A44]" />
                Organization Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Organization Name *</Label>
                  <Input
                    placeholder="Your organization name"
                    value={orgData.organization_name}
                    onChange={(e) => setOrgData({...orgData, organization_name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Organization Type *</Label>
                  <select
                    value={orgData.organization_type}
                    onChange={(e) => setOrgData({...orgData, organization_type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    disabled={orgTypesLoading}
                  >
                    <option value="">
                      {orgTypesLoading ? 'Loading types...' : 'Select organization type'}
                    </option>
                    {orgTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Official Email *</Label>
                  <Input
                    type="email"
                    placeholder="official@organization.com"
                    value={orgData.official_email}
                    onChange={(e) => setOrgData({...orgData, official_email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Official Phone *</Label>
                  <Input
                    placeholder="+1 (555) 000-0000"
                    value={orgData.official_phone}
                    onChange={(e) => setOrgData({...orgData, official_phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Country *</Label>
                  <Input
                    placeholder="Country"
                    value={orgData.country}
                    onChange={(e) => setOrgData({...orgData, country: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Input
                    placeholder="City"
                    value={orgData.city}
                    onChange={(e) => setOrgData({...orgData, city: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Address *</Label>
                <Input
                  placeholder="Full address"
                  value={orgData.address}
                  onChange={(e) => setOrgData({...orgData, address: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Website URL</Label>
                <Input
                  type="url"
                  placeholder="https://www.organization.com"
                  value={orgData.website_url}
                  onChange={(e) => setOrgData({...orgData, website_url: e.target.value})}
                />
              </div>
              <Button
                onClick={handleOrganizationDetails}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2"
              >
                {isLoading ? 'Saving...' : 'Continue'} <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Use Case */}
        {step === 4 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#009A44]" />
                Define Your Use Case
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>What documents will you issue? *</Label>
                <textarea
                  placeholder="Example: We issue university graduation certificates, diplomas, and academic transcripts"
                  value={useCaseData.use_case_description}
                  onChange={(e) => setUseCaseData({...useCaseData, use_case_description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-24"
                />
              </div>
              <div className="space-y-2">
                <Label>Volume (per month)</Label>
                <Input
                  type="number"
                  placeholder="Estimated number of documents per month"
                  value={useCaseData.volume_per_month}
                  onChange={(e) => setUseCaseData({...useCaseData, volume_per_month: e.target.value})}
                />
              </div>
              <Button
                onClick={handleUseCaseSubmit}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2"
              >
                {isLoading ? 'Saving...' : 'Continue'} <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Authorization */}
        {step === 5 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#009A44]" />
                Authorization Confirmation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-900">
                  By checking this box, you confirm that you are authorized to represent this organization and submit this registration.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Checkbox
                  id="authorized"
                  checked={isAuthorized}
                  onCheckedChange={(checked) => setIsAuthorized(checked as boolean)}
                />
                <Label htmlFor="authorized" className="cursor-pointer">
                  I confirm I am authorized to represent this organization
                </Label>
              </div>
              <Button
                onClick={handleAuthorizationConfirm}
                disabled={isLoading || !isAuthorized}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2"
              >
                {isLoading ? 'Confirming...' : 'Confirm'} <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 6: Document Upload */}
        {step === 6 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#009A44]" />
                Upload Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-900">
                  Upload your business documents. You can upload them now or skip to complete registration.
                </p>
              </div>
              <div className="space-y-3">
                {['business_license', 'authorization_letter', 'registration_certificate'].map((docType) => (
                  <div key={docType} className={`p-4 border-2 rounded-lg transition-all ${
                    uploadedDocuments[docType as keyof typeof uploadedDocuments]
                      ? 'border-green-300 bg-green-50'
                      : 'border-dashed border-gray-300 bg-white'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm font-semibold capitalize">{docType.replace(/_/g, ' ')}</Label>
                      {uploadedDocuments[docType as keyof typeof uploadedDocuments] && (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleDocumentUpload(e.target.files[0], docType);
                        }
                      }}
                      className="mt-2 w-full text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-2">Accepted formats: PDF, JPG, PNG (Max 5MB)</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setStep(7)}
                  className="flex-1 bg-[#009A44] hover:bg-[#007A35] gap-2"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 7: Submit Application */}
        {step === 7 && (
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#009A44]" />
                Review & Submit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-900">
                  Your application is ready to submit. Please review all information before submitting.
                </p>
              </div>
              <Button
                onClick={handleApplicationSubmit}
                disabled={isLoading}
                className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2"
              >
                {isLoading ? 'Submitting...' : 'Submit Application'} <CheckCircle2 className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
