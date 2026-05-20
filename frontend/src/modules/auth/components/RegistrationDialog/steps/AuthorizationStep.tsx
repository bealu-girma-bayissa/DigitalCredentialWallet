import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface AuthorizationStepProps {
  isAuthorized: boolean;
  onChange: (value: boolean) => void;
}

export function AuthorizationStep({ isAuthorized, onChange }: AuthorizationStepProps) {
  return (
    <div className="space-y-4">
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
        By checking this box, you confirm that you are authorized to represent this organization and submit this registration.
      </div>

      <div className="flex items-start gap-3">
        <Checkbox
          id="authorized"
          checked={isAuthorized}
          onCheckedChange={(checked) => onChange(checked as boolean)}
          className="mt-1"
        />
        <Label htmlFor="authorized" className="cursor-pointer">
          I confirm I am authorized to represent this organization and submit this registration
        </Label>
      </div>
    </div>
  );
}
