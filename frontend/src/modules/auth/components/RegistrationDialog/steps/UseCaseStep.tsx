import { FileText, Hash, Info } from 'lucide-react';

interface UseCaseStepProps {
  data: {
    use_case_description: string;
    volume_per_month: string;
  };
  onChange: (data: any) => void;
}

const inputBase =
  'w-full px-4 py-3 bg-white border border-[#D6CFC4] rounded-xl text-[#1A2820] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D4A953]/50 focus:border-[#D4A953] transition-all duration-200 text-sm';

const labelBase = 'block text-sm font-semibold text-[#2D3B35] mb-1.5';

export function UseCaseStep({ data, onChange }: UseCaseStepProps) {
  return (
    <div className="space-y-5">
      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-[#FDF8EE] border border-[#D4A953]/30 rounded-xl">
        <Info className="w-5 h-5 text-[#D4A953] mt-0.5 flex-shrink-0" />
        <p className="text-sm text-[#5A4520] font-medium leading-relaxed">
          Tell us about the types of documents you plan to issue and the expected monthly volume
        </p>
      </div>

      {/* Description Textarea */}
      <div className="space-y-1">
        <label className={labelBase}>
          <span className="flex items-center gap-2">
            <FileText size={14} className="text-[#D4A953]" />
            What documents will you issue? <span className="text-red-500">*</span>
          </span>
        </label>
        <textarea
          placeholder="Example: We issue university graduation certificates, diplomas, and academic transcripts to registered students..."
          value={data.use_case_description}
          onChange={(e) => onChange({ ...data, use_case_description: e.target.value })}
          rows={5}
          className={`${inputBase} resize-none leading-relaxed`}
        />
        <p className="text-xs text-[#9CA3AF] mt-1">
          Be specific — this helps our team approve your application faster
        </p>
      </div>

      {/* Volume */}
      <div className="space-y-1">
        <label className={labelBase}>
          <span className="flex items-center gap-2">
            <Hash size={14} className="text-[#D4A953]" />
            Estimated Volume per Month
          </span>
        </label>
        <input
          type="number"
          placeholder="e.g. 500"
          value={data.volume_per_month}
          onChange={(e) => onChange({ ...data, volume_per_month: e.target.value })}
          className={inputBase}
          min="0"
        />
        <p className="text-xs text-[#9CA3AF] mt-1">
          Approximate number of credentials you expect to issue monthly
        </p>
      </div>
    </div>
  );
}
