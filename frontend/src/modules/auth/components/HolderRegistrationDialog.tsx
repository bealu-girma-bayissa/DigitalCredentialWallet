import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authService, HolderRequestOtpResponse } from '@/core/auth/authService';
import { User, Shield, Info, ArrowLeft, KeyRound, Mail, Lock } from 'lucide-react';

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
      <DialogContent className="max-w-md rounded-2xl p-0 border border-[#E2DDD4] bg-[#F7F5F0] overflow-hidden shadow-2xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-[#D4A953] to-[#009A44] h-1.5" />
        
        <div className="px-6 sm:px-8 py-8 sm:py-10">
          {/* Header Info */}
          <div className="mb-6 text-center space-y-3">
            <div className="h-16 w-16 mx-auto bg-white rounded-2xl flex items-center justify-center shadow-md border border-[#E2DDD4] p-2">
              <img
                src="/ethiologo.png"
                alt="Ethiopia Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#1A2820]">Holder Registration</h2>
              <p className="text-sm text-[#4A5351]">
                {step === 1 
                  ? 'Enter your National ID (FIN) to verify identity' 
                  : 'Complete your web profile setup'}
              </p>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="national_id" className="text-sm font-bold text-[#1A2820]">National ID (FIN)</Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#D4A953] transition-colors" />
                  <Input
                    id="national_id"
                    placeholder="Enter your national ID number"
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    className="h-12 pl-12 pr-4 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                  />
                </div>
              </div>
              
              <Button 
                onClick={handleRequestOtp} 
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-white font-bold shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 mt-2"
              >
                {loading ? 'Requesting OTP...' : 'Request OTP'}
              </Button>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(handleRegister)} className="space-y-4">
              {otpResponse?.account_exists && (
                <div className="bg-[#FDF8EE] p-3 rounded-xl border border-[#D4A953]/20 text-xs text-[#5A4520] leading-relaxed mb-2 flex gap-2">
                  <Info className="h-4 w-4 text-[#D4A953] flex-shrink-0 mt-0.5" />
                  <div>
                    We found an existing mobile account linked to this ID.
                    Please enter the phone number associated with your mobile wallet to link them.
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="otp" className="text-sm font-bold text-[#1A2820]">OTP ({otpResponse?.masked_phone})</Label>
                  <div className="relative group">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF] group-focus-within:text-[#D4A953] transition-colors" />
                    <Input
                      id="otp"
                      placeholder="6-digit OTP"
                      className="h-12 pl-10 pr-3 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                      {...form.register('otp', { required: true })}
                    />
                  </div>
                </div>

                {otpResponse?.account_exists && (
                  <div className="space-y-2">
                    <Label htmlFor="phone_number" className="text-sm font-bold text-[#1A2820]">Phone Number</Label>
                    <Input
                      id="phone_number"
                      placeholder="e.g. 0911223344"
                      className="h-12 px-4 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                      {...form.register('phone_number', { required: otpResponse.account_exists })}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-bold text-[#1A2820]">Username</Label>
                <Input
                  id="username"
                  placeholder="Choose a username"
                  className="h-12 px-4 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                  {...form.register('username', { required: true })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-bold text-[#1A2820]">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#D4A953] transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@email.com"
                    className="h-12 pl-12 pr-4 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                    {...form.register('email', { required: true })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-bold text-[#1A2820]">Secure Password</Label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#D4A953] transition-colors" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="At least 8 characters"
                    className="h-12 pl-12 pr-4 rounded-xl border-[#D6CFC4] bg-white focus:bg-white focus:ring-2 focus:ring-[#D4A953]/20 focus:border-[#D4A953] transition-all placeholder:text-[#9CA3AF] text-[#1A2820]"
                    {...form.register('password', { required: true })}
                  />
                </div>
              </div>

              <div className="flex justify-between mt-6 gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep(1)}
                  className="border-[#D6CFC4] text-[#4A5351] hover:bg-white/40 h-12 px-6 rounded-xl flex items-center gap-1.5"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="bg-[#009A44] hover:bg-[#007A34] text-white font-bold h-12 px-6 rounded-xl shadow-md hover:shadow-lg flex-1"
                >
                  {loading ? 'Registering...' : '✓ Complete Setup'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
