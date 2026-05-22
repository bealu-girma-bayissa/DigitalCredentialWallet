import { Checkbox } from '@/components/ui/checkbox';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

interface AuthorizationStepProps {
  isAuthorized: boolean;
  onChange: (value: boolean) => void;
}

export function AuthorizationStep({ isAuthorized, onChange }: AuthorizationStepProps) {
  return (
    <div className="space-y-6">
      {/* Warning Banner */}
      <div className="flex items-start gap-3 p-4 bg-[#FFF8EC] border border-[#F5A623]/30 rounded-xl">
        <ShieldAlert className="w-5 h-5 text-[#F5A623] mt-0.5 flex-shrink-0" />
        <p className="text-sm text-[#7A4F00] font-medium leading-relaxed">
          This step confirms you have legal authority to register on behalf of your organization. Providing false information is a violation of our terms.
        </p>
      </div>

      {/* Authorization Statement */}
      <div className="p-6 bg-white border border-[#D6CFC4] rounded-2xl space-y-4 shadow-sm">
        <h3 className="text-base font-bold text-[#1A2820]">Authorization Declaration</h3>
        <ul className="space-y-2.5 text-sm text-[#4A5351]">
          {[
            'I am an authorized representative of this organization',
            'The information provided is accurate and complete',
            'I have read and agree to the Terms of Service',
            'I understand that false information may result in account suspension',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#009A44] mt-0.5 flex-shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Checkbox */}
      <div
        onClick={() => onChange(!isAuthorized)}
        className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
          isAuthorized
            ? 'border-[#009A44] bg-[#EEF7F1]'
            : 'border-[#D6CFC4] bg-white hover:border-[#D4A953]/50 hover:bg-[#FDFAF5]'
        }`}
      >
        <Checkbox
          id="authorized"
          checked={isAuthorized}
          onCheckedChange={(checked) => onChange(checked as boolean)}
          className="mt-0.5 data-[state=checked]:bg-[#009A44] data-[state=checked]:border-[#009A44]"
        />
        <label htmlFor="authorized" className="cursor-pointer text-sm font-semibold text-[#1A2820] leading-relaxed">
          I confirm I am an authorized representative of this organization and accept all terms and conditions
        </label>
      </div>
    </div>
  );
}
