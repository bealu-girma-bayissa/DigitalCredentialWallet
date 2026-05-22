import { Label } from '@/components/ui/label';
import { AlertCircle, Building2, Mail, Phone, MapPin, Globe, Tag } from 'lucide-react';

interface OrganizationDetailsStepProps {
  data: {
    organization_name: string;
    organization_type: string;
    official_email: string;
    official_phone: string;
    country: string;
    city: string;
    address: string;
  };
  onChange: (data: any) => void;
  errors: Record<string, string>;
  orgTypes: Array<{ id: string; name: string }>;
  orgTypesLoading: boolean;
}

const inputBase =
  'w-full px-4 py-3 bg-white border border-[#D6CFC4] rounded-xl text-[#1A2820] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D4A953]/50 focus:border-[#D4A953] transition-all duration-200 text-sm';

const labelBase = 'block text-sm font-semibold text-[#2D3B35] mb-1.5';

function FieldIcon({ icon: Icon }: { icon: any }) {
  return (
    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4A953] pointer-events-none">
      <Icon size={16} />
    </div>
  );
}

export function OrganizationDetailsStep({
  data,
  onChange,
  errors,
  orgTypes,
  orgTypesLoading,
}: OrganizationDetailsStepProps) {
  return (
    <div className="space-y-5">
      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-[#FDF8EE] border border-[#D4A953]/30 rounded-xl">
        <Building2 className="w-5 h-5 text-[#D4A953] mt-0.5 flex-shrink-0" />
        <p className="text-sm text-[#5A4520] font-medium leading-relaxed">
          Provide your official organization details. This information will be reviewed by our team.
        </p>
      </div>

      {/* Organization Name */}
      <div className="space-y-1">
        <label className={labelBase}>
          Organization Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <FieldIcon icon={Building2} />
          <input
            placeholder="e.g. Addis Ababa University"
            value={data.organization_name}
            onChange={(e) => onChange({ ...data, organization_name: e.target.value })}
            className={`${inputBase} pl-10 ${errors.organization_name ? 'border-red-400 focus:ring-red-300' : ''}`}
          />
        </div>
        {errors.organization_name && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.organization_name}
          </p>
        )}
      </div>

      {/* Organization Type */}
      <div className="space-y-1">
        <label className={labelBase}>
          Organization Type <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <FieldIcon icon={Tag} />
          <select
            value={data.organization_type}
            onChange={(e) => onChange({ ...data, organization_type: e.target.value })}
            disabled={orgTypesLoading}
            className={`${inputBase} pl-10 appearance-none cursor-pointer ${
              errors.organization_type ? 'border-red-400 focus:ring-red-300' : ''
            } ${orgTypesLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <option value="">
              {orgTypesLoading ? 'Loading types...' : 'Select organization type'}
            </option>
            {orgTypes?.length > 0
              ? orgTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))
              : !orgTypesLoading && <option disabled>No types available</option>}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#9CA3AF]">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
        {errors.organization_type && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5" /> {errors.organization_type}
          </p>
        )}
      </div>

      {/* Official Email + Phone */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="space-y-1">
          <label className={labelBase}>
            Official Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FieldIcon icon={Mail} />
            <input
              type="email"
              placeholder="info@organization.gov.et"
              value={data.official_email}
              onChange={(e) => onChange({ ...data, official_email: e.target.value })}
              className={`${inputBase} pl-10 ${errors.official_email ? 'border-red-400 focus:ring-red-300' : ''}`}
            />
          </div>
          {errors.official_email && (
            <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.official_email}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className={labelBase}>Official Phone</label>
          <div className="relative">
            <FieldIcon icon={Phone} />
            <input
              placeholder="+251 11 234 5678"
              value={data.official_phone}
              onChange={(e) => onChange({ ...data, official_phone: e.target.value })}
              className={`${inputBase} pl-10`}
            />
          </div>
        </div>
      </div>

      {/* Country + City */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="space-y-1">
          <label className={labelBase}>
            Country <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FieldIcon icon={Globe} />
            <input
              placeholder="Ethiopia"
              value={data.country}
              onChange={(e) => onChange({ ...data, country: e.target.value })}
              className={`${inputBase} pl-10 ${errors.country ? 'border-red-400 focus:ring-red-300' : ''}`}
            />
          </div>
          {errors.country && (
            <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.country}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className={labelBase}>City</label>
          <div className="relative">
            <FieldIcon icon={MapPin} />
            <input
              placeholder="Addis Ababa"
              value={data.city}
              onChange={(e) => onChange({ ...data, city: e.target.value })}
              className={`${inputBase} pl-10`}
            />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="space-y-1">
        <label className={labelBase}>Address</label>
        <div className="relative">
          <FieldIcon icon={MapPin} />
          <input
            placeholder="Full street address"
            value={data.address}
            onChange={(e) => onChange({ ...data, address: e.target.value })}
            className={`${inputBase} pl-10`}
          />
        </div>
      </div>
    </div>
  );
}
