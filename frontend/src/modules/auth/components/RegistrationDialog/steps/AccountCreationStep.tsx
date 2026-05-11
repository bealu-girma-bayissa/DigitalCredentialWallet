import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Check, X } from 'lucide-react';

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

export function AccountCreationStep({ data, onChange, errors }: AccountCreationStepProps) {
  const passwordChecks = [
    { label: '8+ characters', met: data.password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(data.password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(data.password) },
    { label: 'Number', met: /[0-9]/.test(data.password) },
    { label: 'Special character (!@#$%...)', met: /[!@#$%^&*(),.?":{}|<>]/.test(data.password) },
  ];

  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
        Create your account to get started with credential management
      </div>

      <div className="space-y-2">
        <Label>Full Name *</Label>
        <Input
          placeholder="Your full name"
          value={data.full_name}
          onChange={(e) => onChange({ ...data, full_name: e.target.value })}
          className={errors.full_name ? 'border-red-500' : ''}
        />
        {errors.full_name && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.full_name}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Official Email *</Label>
        <Input
          type="email"
          placeholder="your@organization.com"
          value={data.email}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
          className={errors.email ? 'border-red-500' : ''}
        />
        {errors.email && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.email}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Phone Number *</Label>
        <Input
          placeholder="+251 912 345 678"
          value={data.phone_number}
          onChange={(e) => onChange({ ...data, phone_number: e.target.value })}
          className={errors.phone_number ? 'border-red-500' : ''}
        />
        {errors.phone_number && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.phone_number}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Your Role in Organization *</Label>
        <Input
          placeholder="e.g. CTO, IT Manager, Director"
          value={data.organization_role}
          onChange={(e) => onChange({ ...data, organization_role: e.target.value })}
          className={errors.organization_role ? 'border-red-500' : ''}
        />
        {errors.organization_role && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.organization_role}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Password *</Label>
        <Input
          type="password"
          placeholder="Enter secure password"
          value={data.password}
          onChange={(e) => onChange({ ...data, password: e.target.value })}
          className={errors.password ? 'border-red-500' : ''}
        />
        {data.password && (
          <div className="grid grid-cols-2 gap-1 mt-1">
            {passwordChecks.map((check) => (
              <p key={check.label} className={`text-xs flex items-center gap-1 ${check.met ? 'text-green-600' : 'text-gray-400'}`}>
                {check.met ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                {check.label}
              </p>
            ))}
          </div>
        )}
        {errors.password && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.password}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Confirm Password *</Label>
        <Input
          type="password"
          placeholder="Confirm password"
          value={data.confirm_password}
          onChange={(e) => onChange({ ...data, confirm_password: e.target.value })}
          className={errors.confirm_password ? 'border-red-500' : ''}
        />
        {errors.confirm_password && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.confirm_password}
          </p>
        )}
      </div>
    </div>
  );
}
