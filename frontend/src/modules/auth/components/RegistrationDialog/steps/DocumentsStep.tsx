import { Upload, FileText, ImageIcon, Info } from 'lucide-react';
import { useState } from 'react';

interface DocumentsStepProps {
  onFileSelect: (docType: string, file: File) => void;
}

const docTypeLabels: Record<string, { label: string; desc: string; icon: any }> = {
  business_license: {
    label: 'Business License',
    desc: 'Official business registration license',
    icon: FileText,
  },
  authorization_letter: {
    label: 'Authorization Letter',
    desc: 'Letter confirming your authority to register',
    icon: FileText,
  },
  registration_certificate: {
    label: 'Registration Certificate',
    desc: 'Organization registration or incorporation certificate',
    icon: FileText,
  },
};

export function DocumentsStep({ onFileSelect }: DocumentsStepProps) {
  const documentTypes = ['business_license', 'authorization_letter', 'registration_certificate'];
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5">
      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-[#EEF7F1] border border-[#009A44]/30 rounded-xl">
        <Info className="w-5 h-5 text-[#009A44] mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm text-[#1A4A2E] font-medium leading-relaxed">
            Upload supporting documents to speed up your application review
          </p>
          <p className="text-xs text-[#4A7A5A] mt-1">
            Accepted formats: PDF, JPG, PNG (max 10MB each)
          </p>
        </div>
      </div>

      {/* Document Upload Cards */}
      {documentTypes.map((docType) => {
        const meta = docTypeLabels[docType];
        const Icon = meta.icon;
        const uploaded = uploadedFiles[docType];

        return (
          <label
            key={docType}
            className={`block p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 group ${
              uploaded
                ? 'border-[#009A44]/50 bg-[#F0FAF3]'
                : 'border-[#D6CFC4] bg-white hover:border-[#D4A953] hover:bg-[#FDFAF5]'
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                  uploaded
                    ? 'bg-[#009A44]/15 text-[#009A44]'
                    : 'bg-[#F4F0EA] text-[#D4A953] group-hover:bg-[#D4A953]/15'
                }`}
              >
                {uploaded ? <FileText size={22} /> : <Upload size={22} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#1A2820]">{meta.label}</p>
                <p className="text-xs text-[#7A8580] mt-0.5">{meta.desc}</p>
                {uploaded ? (
                  <p className="text-xs text-[#009A44] font-medium mt-2 flex items-center gap-1">
                    <FileText size={12} /> {uploaded}
                  </p>
                ) : (
                  <p className="text-xs text-[#D4A953] font-medium mt-2 group-hover:text-[#C49A45]">
                    Click to upload or drag and drop
                  </p>
                )}
              </div>
            </div>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setUploadedFiles((prev) => ({
                    ...prev,
                    [docType]: e.target.files![0].name,
                  }));
                  onFileSelect(docType, e.target.files[0]);
                }
              }}
            />
          </label>
        );
      })}
    </div>
  );
}
