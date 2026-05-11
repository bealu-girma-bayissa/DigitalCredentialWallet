import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface UseCaseStepProps {
  data: {
    use_case_description: string;
    volume_per_month: string;
  };
  onChange: (data: any) => void;
}

export function UseCaseStep({ data, onChange }: UseCaseStepProps) {
  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
        Tell us what documents you will issue and the expected volume
      </div>

      <div className="space-y-2">
        <Label>What documents will you issue? *</Label>
        <textarea
          placeholder="Example: We issue university graduation certificates, diplomas, and academic transcripts"
          value={data.use_case_description}
          onChange={(e) => onChange({ ...data, use_case_description: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#009A44] min-h-24"
        />
      </div>

      <div className="space-y-2">
        <Label>Volume (per month)</Label>
        <Input
          type="number"
          placeholder="Estimated number of documents per month"
          value={data.volume_per_month}
          onChange={(e) => onChange({ ...data, volume_per_month: e.target.value })}
        />
      </div>
    </div>
  );
}
