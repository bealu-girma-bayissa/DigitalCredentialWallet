import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Check, X, User, Mail, Phone, Briefcase, Lock, ShieldCheck } from 'lucide-react';

interface AccountCreationStepProps {
  data: {
    full_name: string;
    email: string;
    phone_number: string;
    password: string;
    confirm_password: string;
    organization_role: string;
  };
  onChange: (data: any) => void;
  errors: Record<string, string>;
}

const inputBase =
  'w-full px-4 py-3 bg-white border border-[#D6CFC4] rounded-xl text-[#1A2820] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D4A953]/50 focus:border-[#D4A953] transition-all duration-200 text-sm';

const labelBase = 'block text-sm font-semibold text-[#2D3B35] mb-1.5';

function FieldWrapper({ children }: { children: React.ReactNode }) {
  return <div className="space-y-1">{children}</div>;
}

function FieldIcon({ icon: Icon }: { icon: any }) {
  return (
    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4A953]">
      <Icon size={16} />
    </div>
  );
}

export function AccountCreationStep({ data, onChange, errors }: AccountCreationStepProps) {
  const passwordChecks = [
    { label: '8+ characters', met: data.password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(data.password) },
    { label: 'Lowercase', met: /[a-z]/.test(data.password) },
    { label: 'Number', met: /[0-9]/.test(data.password) },
    { label: 'Special char', met: /[!@#$%^&*(),.?":{}|<>]/.test(data.password) },
  ];

  return (
    <div className="space-y-5">
      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-[#EEF7F1] border border-[#009A44]/30 rounded-xl">
        <ShieldCheck className="w-5 h-5 text-[#009A44] mt-0.5 flex-shrink-0" />
        <p className="text-sm text-[#1A4A2E] font-medium leading-relaxed">
          Create a secure account to manage credentials for your organization
        </p>
      </div>

      {/* Full Name */}
      <FieldWrapper>
        <label className={labelBase}>Full Name <span className="text-red-500">*</span></label>
        <div className="relative">
          <FieldIcon icon={User} />
          <input
            placeholder="Enter your full name"
            value={data.full_name}
            onChange={(e) => onChange({ ...data, full_name: e.target.value })}
            className={`${inputBase} pl-10 ${errors.full_name ? 'border-red-400 focus:ring-red-300' : ''}`}
          />
        </div>
        {errors.full_name && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.full_name}
          </p>
        )}
      </FieldWrapper>

      {/* Email */}
      <FieldWrapper>
        <label className={labelBase}>Official Email <span className="text-red-500">*</span></label>
        <div className="relative">
          <FieldIcon icon={Mail} />
          <input
            type="email"
            placeholder="you@organization.gov.et"
            value={data.email}
            onChange={(e) => onChange({ ...data, email: e.target.value })}
            className={`${inputBase} pl-10 ${errors.email ? 'border-red-400 focus:ring-red-300' : ''}`}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
          </p>
        )}
      </FieldWrapper>

      {/* Phone + Role in a grid */}
      <div className="grid sm:grid-cols-2 gap-5">
        <FieldWrapper>
          <label className={labelBase}>Phone Number <span className="text-red-500">*</span></label>
          <div className="relative">
            <FieldIcon icon={Phone} />
            <input
              placeholder="+251 912 345 678"
              value={data.phone_number}
              onChange={(e) => onChange({ ...data, phone_number: e.target.value })}
              className={`${inputBase} pl-10 ${errors.phone_number ? 'border-red-400 focus:ring-red-300' : ''}`}
            />
          </div>
          {errors.phone_number && (
            <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.phone_number}
            </p>
          )}
        </FieldWrapper>

        <FieldWrapper>
          <label className={labelBase}>Your Role <span className="text-red-500">*</span></label>
          <div className="relative">
            <FieldIcon icon={Briefcase} />
            <input
              placeholder="e.g. CTO, IT Manager"
              value={data.organization_role}
              onChange={(e) => onChange({ ...data, organization_role: e.target.value })}
              className={`${inputBase} pl-10 ${errors.organization_role ? 'border-red-400 focus:ring-red-300' : ''}`}
            />
          </div>
          {errors.organization_role && (
            <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.organization_role}
            </p>
          )}
        </FieldWrapper>
      </div>

      {/* Password */}
      <FieldWrapper>
        <label className={labelBase}>Password <span className="text-red-500">*</span></label>
        <div className="relative">
          <FieldIcon icon={Lock} />
          <input
            type="password"
            placeholder="Create a strong password"
            value={data.password}
            onChange={(e) => onChange({ ...data, password: e.target.value })}
            className={`${inputBase} pl-10 ${errors.password ? 'border-red-400 focus:ring-red-300' : ''}`}
          />
        </div>
        {data.password && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-2 p-3 bg-[#F4F6F4] rounded-lg border border-[#E2E8E4]">
            {passwordChecks.map((check) => (
              <span
                key={check.label}
                className={`text-xs flex items-center gap-1 font-medium ${
                  check.met ? 'text-[#009A44]' : 'text-[#9CA3AF]'
                }`}
              >
                {check.met ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                {check.label}
              </span>
            ))}
          </div>
        )}
        {errors.password && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.password}
          </p>
        )}
      </FieldWrapper>

      {/* Confirm Password */}
      <FieldWrapper>
        <label className={labelBase}>Confirm Password <span className="text-red-500">*</span></label>
        <div className="relative">
          <FieldIcon icon={Lock} />
          <input
            type="password"
            placeholder="Re-enter your password"
            value={data.confirm_password}
            onChange={(e) => onChange({ ...data, confirm_password: e.target.value })}
            className={`${inputBase} pl-10 ${errors.confirm_password ? 'border-red-400 focus:ring-red-300' : ''}`}
          />
        </div>
        {data.confirm_password && data.password === data.confirm_password && (
          <p className="text-xs text-[#009A44] flex items-center gap-1 mt-1 font-medium">
            <Check className="w-3.5 h-3.5" /> Passwords match
          </p>
        )}
        {errors.confirm_password && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.confirm_password}
          </p>
        )}
      </FieldWrapper>
    </div>
  );
}
