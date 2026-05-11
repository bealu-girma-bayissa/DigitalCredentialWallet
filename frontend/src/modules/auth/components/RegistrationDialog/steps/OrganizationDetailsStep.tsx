import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';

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

export function OrganizationDetailsStep({
  data,
  onChange,
  errors,
  orgTypes,
  orgTypesLoading,
}: OrganizationDetailsStepProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Organization Name *</Label>
        <Input
          placeholder="Your organization name"
          value={data.organization_name}
          onChange={(e) => onChange({ ...data, organization_name: e.target.value })}
          className={errors.organization_name ? 'border-red-500' : ''}
        />
        {errors.organization_name && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.organization_name}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Organization Type *</Label>
        <select
          value={data.organization_type}
          onChange={(e) => onChange({ ...data, organization_type: e.target.value })}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.organization_type ? 'border-red-500' : 'border-gray-300'
          } ${orgTypesLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={orgTypesLoading}
        >
          <option value="">{orgTypesLoading ? 'Loading organization types...' : 'Select an organization type'}</option>
          {orgTypes && orgTypes.length > 0 ? (
            orgTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))
          ) : (
            <option disabled>No organization types available</option>
          )}
        </select>
        {errors.organization_type && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.organization_type}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Official Email *</Label>
        <Input
          type="email"
          placeholder="official@organization.com"
          value={data.official_email}
          onChange={(e) => onChange({ ...data, official_email: e.target.value })}
          className={errors.official_email ? 'border-red-500' : ''}
        />
        {errors.official_email && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.official_email}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Official Phone</Label>
        <Input
          placeholder="+1 (555) 000-0000"
          value={data.official_phone}
          onChange={(e) => onChange({ ...data, official_phone: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>Country *</Label>
        <Input
          placeholder="Country"
          value={data.country}
          onChange={(e) => onChange({ ...data, country: e.target.value })}
          className={errors.country ? 'border-red-500' : ''}
        />
        {errors.country && (
          <p className="text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.country}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>City</Label>
        <Input
          placeholder="City"
          value={data.city}
          onChange={(e) => onChange({ ...data, city: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>Address</Label>
        <Input
          placeholder="Full address"
          value={data.address}
          onChange={(e) => onChange({ ...data, address: e.target.value })}
        />
      </div>
    </div>
  );
}
