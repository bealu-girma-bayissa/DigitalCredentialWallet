import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authService, HolderRequestOtpResponse } from '@/core/auth/authService';

interface HolderRegistrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function HolderRegistrationDialog({ open, onOpenChange, onSuccess }: HolderRegistrationDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [otpResponse, setOtpResponse] = useState<HolderRequestOtpResponse | null>(null);

  const [nationalId, setNationalId] = useState('');
  
  const form = useForm({
    defaultValues: {
      otp: '',
      email: '',
      password: '',
      username: '',
      phone_number: '',
    },
  });

  const handleRequestOtp = async () => {
    if (!nationalId) {
      toast.error('Please enter your National ID / FIN');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.requestHolderOtp(nationalId);
      setOtpResponse(response);
      setStep(2);
      toast.success(response.message);
      
      if (response.otp_for_testing) {
        form.setValue('otp', response.otp_for_testing);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (data: any) => {
    setLoading(true);
    try {
      const payload = {
        national_id: nationalId,
        otp: data.otp,
        email: data.email,
        password: data.password,
        username: data.username,
        // Only send phone_number if the account already exists (mobile user case)
        ...(otpResponse?.account_exists && data.phone_number ? { phone_number: data.phone_number } : {})
      };

      const response = await authService.registerHolderWeb(payload);
      
      toast.success(response.message || 'Registration successful!');
      if (response.is_recovery) {
        toast.info('Account linked successfully to your mobile wallet.');
      }

      onSuccess();
      onOpenChange(false);
      resetState();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setStep(1);
    setOtpResponse(null);
    setNationalId('');
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      onOpenChange(val);
      if (!val) resetState();
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Holder Registration</DialogTitle>
          <DialogDescription>
            {step === 1 
              ? 'Enter your National ID (FIN) to get started.' 
              : 'Complete your web profile setup.'}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="national_id">National ID</Label>
              <Input
                id="national_id"
                placeholder="e.g. 1234567890"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
              />
            </div>
            
            <Button onClick={handleRequestOtp} disabled={loading}>
              {loading ? 'Requesting...' : 'Request OTP'}
            </Button>
          </div>
        ) : (
          <form onSubmit={form.handleSubmit(handleRegister)} className="grid gap-4 py-4">
            {otpResponse?.account_exists && (
              <div className="bg-amber-50 p-3 rounded-md text-sm text-amber-800 mb-2">
                We found an existing mobile account linked to this ID.
                Please enter the phone number associated with your mobile wallet to link them.
              </div>
            )}
            
            <div className="grid items-center justify-between grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="otp">OTP ({otpResponse?.masked_phone})</Label>
                <Input
                  id="otp"
                  {...form.register('otp', { required: true })}
                />
              </div>

              {otpResponse?.account_exists && (
                <div className="grid gap-2">
                  <Label htmlFor="phone_number">Phone Number</Label>
                  <Input
                    id="phone_number"
                    placeholder="e.g. 0911223344"
                    {...form.register('phone_number', { required: otpResponse.account_exists })}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-2 mt-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                {...form.register('username', { required: true })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                {...form.register('email', { required: true })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                {...form.register('password', { required: true })}
              />
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Complete Setup'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
