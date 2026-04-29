import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronRight, ChevronLeft, Check, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import baseClient from '@/core/api/baseClient';

const steps = [
  { title: 'Account', description: 'Create your account' },
  { title: 'Organization', description: 'Organization info' },
  { title: 'Use Case', description: 'Define use case' },
  { title: 'Authorization', description: 'Confirm authorization' },
  { title: 'Documents', description: 'Upload documents' },
  { title: 'Review', description: 'Review & submit' },
];

interface IssuerRegistrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IssuerRegistrationDialog({ open, onOpenChange }: IssuerRegistrationDialogProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [orgTypes, setOrgTypes] = useState<Array<{id: string; name: string}>>([]);
  const [orgTypesLoading, setOrgTypesLoading] = useState(true);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    const fetchOrgTypes = async () => {
      try {
        const response = await baseClient.get('/organizations/register/types/');
        if (response.data.success && response.data.data) {
          setOrgTypes(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch organization types:', error);
      } finally {
        setOrgTypesLoading(false);
      }
    };
    
    if (open) fetchOrgTypes();
  }, [open]);

  const [accountData, setAccountData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    confirm_password: '',
    organization_role: 'Admin'
  });

  const [otpData, setOtpData] = useState({
    email_otp: ''
  });

  const [orgData, setOrgData] = useState({
    organization_name: '',
    organization_type: '',
    official_email: '',
    official_phone: '',
    country: '',
    city: '',
    address: ''
  });

  const [useCaseData, setUseCaseData] = useState({
    use_case_description: '',
    volume_per_month: ''
  });

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [organizationId, setOrganizationId] = useState<string>('');

  const handleAccountCreation = async () => {
    if (!accountData.email || !accountData.full_name || !accountData.phone_number || !accountData.password) {
      toast({ title: 'Missing Fields', description: 'Please fill all required fields', variant: 'destructive' });
      return;
    }

    if (accountData.password !== accountData.confirm_password) {
      toast({ title: 'Password Mismatch', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(accountData.email)) {
      toast({ title: 'Invalid Email', description: 'Please enter a valid email address', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await baseClient.post('/organizations/register/account-creation/', {
        registration_role: 'issuer',
        email: accountData.email,
        full_name: accountData.full_name,
        phone_number: accountData.phone_number,
        password: accountData.password,
        organization_role: accountData.organization_role
      });

      if (response.data.success) {
        setUserId(response.data.data.user_id);
        // Store the access token for authenticated requests
        if (response.data.data.access_token) {
          localStorage.setItem('authToken', response.data.data.access_token);
          localStorage.setItem('auth_token', response.data.data.access_token);
        }
        setCompletedSteps([...completedSteps, 1]);
        setStep(2); // Skip OTP, go directly to organization
        toast({ title: '✓ Account Created', description: 'Welcome! Let\'s set up your organization.' });
      } else {
        const errorMsg = response.data.error || response.data.message || 'Failed to create account';
        const errorField = response.data.field ? ` (${response.data.field})` : '';
        console.error('Account creation error:', response.data);
        toast({ title: 'Account Creation Failed', description: errorMsg + errorField, variant: 'destructive' });
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to create account';
      console.error('Account creation exception:', error);
      toast({ title: 'Connection Error', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOrganizationDetails = async () => {
    if (!orgData.organization_name || !orgData.official_email || !orgData.country) {
      toast({ title: 'Missing Fields', description: 'Please fill all required fields', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      console.log('Sending organization details:', orgData);
      const response = await baseClient.post('/organizations/register/organization-details/', {
        user_id: userId,
        ...orgData
      });

      if (response.data.success) {
        setOrganizationId(response.data.data.organization_id);
        setCompletedSteps([...completedSteps, 2]);
        setStep(3);
        toast({ title: 'Success', description: 'Organization details saved' });
      } else {
        const errorMsg = response.data.error || response.data.message || 'Failed to save organization details';
        console.error('Organization details error:', response.data);
        toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to save organization details';
      console.error('Organization details exception:', error);
      toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseCaseSubmit = async () => {
    if (!useCaseData.use_case_description) {
      toast({ title: 'Missing Use Case', description: 'Please describe your use case', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await baseClient.post('/organizations/register/use-case/', {
        user_id: userId,
        organization_id: organizationId,
        ...useCaseData
      });

      if (response.data.success) {
        setStep(4);
        toast({ title: 'Success', description: 'Use case saved' });
      } else {
        const errorMsg = response.data.error || response.data.message || 'Failed to save use case';
        console.error('Use case error:', response.data);
        toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to save use case';
      console.error('Use case exception:', error);
      toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthorizationConfirm = async () => {
    if (!isAuthorized) {
      toast({ title: 'Authorization Required', description: 'Please confirm you are authorized', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await baseClient.post('/organizations/register/authorization/', {
        user_id: userId,
        organization_id: organizationId,
        is_authorized_representative: isAuthorized,
        organization_role: accountData.organization_role
      });

      if (response.data.success) {
        setStep(5);
        toast({ title: 'Success', description: 'Authorization confirmed' });
      } else {
        const errorMsg = response.data.error || response.data.message || 'Failed to confirm authorization';
        console.error('Authorization error:', response.data);
        toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to confirm authorization';
      console.error('Authorization exception:', error);
      toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplicationSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await baseClient.post('/organizations/register/submit-application/', {
        user_id: userId,
        organization_id: organizationId
      });

      if (response.data.success) {
        setStep(6);
        toast({ title: 'Success', description: 'Application submitted successfully' });
      } else {
        const errorMsg = response.data.error || response.data.message || 'Failed to submit application';
        console.error('Application submit error:', response.data);
        toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to submit application';
      console.error('Application submit exception:', error);
      toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Progress */}
        <div className="flex justify-between items-center mb-6">
          {steps.map((s, idx) => (
            <div key={idx} className="flex items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                idx + 1 <= step ? 'bg-[#009A44] text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {idx + 1 < step ? <Check size={16} /> : idx + 1}
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 ${idx + 1 < step ? 'bg-[#009A44]' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <DialogHeader>
          <DialogTitle>{steps[step - 1].title}</DialogTitle>
          <DialogDescription>{steps[step - 1].description}</DialogDescription>
        </DialogHeader>

        {/* Step 1: Account Creation */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
              Create your account to get started with credential management
            </div>
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input placeholder="Your full name" value={accountData.full_name} onChange={(e) => setAccountData({...accountData, full_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Official Email *</Label>
              <Input type="email" placeholder="your@organization.com" value={accountData.email} onChange={(e) => setAccountData({...accountData, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Phone Number *</Label>
              <Input placeholder="+1 (555) 000-0000" value={accountData.phone_number} onChange={(e) => setAccountData({...accountData, phone_number: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Password *</Label>
              <Input type="password" placeholder="Enter secure password" value={accountData.password} onChange={(e) => setAccountData({...accountData, password: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Confirm Password *</Label>
              <Input type="password" placeholder="Confirm password" value={accountData.confirm_password} onChange={(e) => setAccountData({...accountData, confirm_password: e.target.value})} />
            </div>
          </div>
        )}

        {/* Step 2: OTP Verification */}
        {/* Step 2: Organization Details */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Organization Name *</Label>
              <Input placeholder="Your organization name" value={orgData.organization_name} onChange={(e) => setOrgData({...orgData, organization_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Organization Type *</Label>
              <select value={orgData.organization_type} onChange={(e) => setOrgData({...orgData, organization_type: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md" disabled={orgTypesLoading}>
                <option value="">{orgTypesLoading ? 'Loading...' : 'Select type'}</option>
                {orgTypes.map((type) => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Official Email *</Label>
              <Input type="email" placeholder="official@organization.com" value={orgData.official_email} onChange={(e) => setOrgData({...orgData, official_email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Official Phone *</Label>
              <Input placeholder="+1 (555) 000-0000" value={orgData.official_phone} onChange={(e) => setOrgData({...orgData, official_phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Country *</Label>
              <Input placeholder="Country" value={orgData.country} onChange={(e) => setOrgData({...orgData, country: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>City *</Label>
              <Input placeholder="City" value={orgData.city} onChange={(e) => setOrgData({...orgData, city: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Address *</Label>
              <Input placeholder="Full address" value={orgData.address} onChange={(e) => setOrgData({...orgData, address: e.target.value})} />
            </div>
          </div>
        )}

        {/* Step 3: Use Case */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>What documents will you issue? *</Label>
              <textarea placeholder="Example: We issue university graduation certificates, diplomas, and academic transcripts" value={useCaseData.use_case_description} onChange={(e) => setUseCaseData({...useCaseData, use_case_description: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-24" />
            </div>
            <div className="space-y-2">
              <Label>Volume (per month)</Label>
              <Input type="number" placeholder="Estimated number of documents per month" value={useCaseData.volume_per_month} onChange={(e) => setUseCaseData({...useCaseData, volume_per_month: e.target.value})} />
            </div>
          </div>
        )}

        {/* Step 4: Authorization */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
              By checking this box, you confirm that you are authorized to represent this organization and submit this registration.
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="authorized" checked={isAuthorized} onCheckedChange={(checked) => setIsAuthorized(checked as boolean)} />
              <Label htmlFor="authorized" className="cursor-pointer">I confirm I am authorized to represent this organization</Label>
            </div>
          </div>
        )}

        {/* Step 5: Documents */}
        {step === 5 && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">Upload required documents (optional)</p>
            {['business_license', 'authorization_letter', 'registration_certificate'].map((docType) => (
              <div key={docType} className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
                <Label className="text-sm font-semibold capitalize">{docType.replace(/_/g, ' ')}</Label>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-2 w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Step 6: Review */}
        {step === 6 && (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-900">
              Your application has been submitted successfully! Our team will review it and contact you soon.
            </div>
            <div className="flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
          </div>
        )}

        <DialogFooter className="flex items-center justify-between gap-4">
          <div>
            {step > 1 && step <= 2 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} disabled={isLoading}>
                <ChevronLeft size={18} className="mr-1" /> Back
              </Button>
            )}
            {step > 2 && (
              <div className="text-xs text-gray-500">
                Cannot go back to previous steps
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            {step < 7 ? (
              <Button onClick={async () => {
                if (step === 1) await handleAccountCreation();
                else if (step === 2) await handleOrganizationDetails();
                else if (step === 3) await handleUseCaseSubmit();
                else if (step === 4) await handleAuthorizationConfirm();
                else if (step === 5) await handleApplicationSubmit();
              }} disabled={isLoading} className="bg-[#009A44] hover:bg-[#007A35]">
                {isLoading ? 'Processing...' : 'Continue'} <ChevronRight size={18} className="ml-1" />
              </Button>
            ) : (
              <Button onClick={() => onOpenChange(false)} className="bg-[#009A44] hover:bg-[#007A35]">
                Close
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
