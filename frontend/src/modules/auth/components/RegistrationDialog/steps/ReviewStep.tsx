import { CheckCircle2, Building2, Clock, Mail } from 'lucide-react';

interface ReviewStepProps {
  organizationName: string;
}

export function ReviewStep({ organizationName }: ReviewStepProps) {
  return (
    <div className="space-y-6">
      {/* Success Illustration */}
      <div className="text-center pt-4">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#009A44]/20 to-[#009A44]/5 flex items-center justify-center mx-auto">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#009A44] to-[#007A34] flex items-center justify-center shadow-lg shadow-[#009A44]/30">
              <CheckCircle2 className="w-9 h-9 text-white" />
            </div>
          </div>
        </div>
        <h3 className="text-xl font-bold text-[#1A2820] mt-5">Ready to Submit</h3>
        <p className="text-sm text-[#4A5351] mt-2 max-w-md mx-auto leading-relaxed">
          Please review your application details before submitting. Our team will review and approve within 1-3 business days.
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid gap-3">
        <div className="flex items-center gap-4 p-4 bg-white border border-[#D6CFC4] rounded-xl">
          <div className="w-10 h-10 rounded-lg bg-[#D4A953]/15 flex items-center justify-center flex-shrink-0">
            <Building2 size={18} className="text-[#D4A953]" />
          </div>
          <div>
            <p className="text-xs text-[#7A8580] font-medium">Organization</p>
            <p className="text-sm font-bold text-[#1A2820]">{organizationName || 'Not specified'}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 bg-white border border-[#D6CFC4] rounded-xl">
          <div className="w-10 h-10 rounded-lg bg-[#009A44]/15 flex items-center justify-center flex-shrink-0">
            <Clock size={18} className="text-[#009A44]" />
          </div>
          <div>
            <p className="text-xs text-[#7A8580] font-medium">Review Time</p>
            <p className="text-sm font-bold text-[#1A2820]">1-3 Business Days</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 bg-white border border-[#D6CFC4] rounded-xl">
          <div className="w-10 h-10 rounded-lg bg-[#0056D2]/15 flex items-center justify-center flex-shrink-0">
            <Mail size={18} className="text-[#0056D2]" />
          </div>
          <div>
            <p className="text-xs text-[#7A8580] font-medium">Notification</p>
            <p className="text-sm font-bold text-[#1A2820]">You'll receive an email update</p>
          </div>
        </div>
      </div>

      {/* Submit Note */}
      <div className="p-4 bg-[#FDF8EE] border border-[#D4A953]/30 rounded-xl text-center">
        <p className="text-sm text-[#5A4520] font-medium">
          Click <strong>"Submit Application"</strong> below to complete your registration
        </p>
      </div>
    </div>
  );
}
