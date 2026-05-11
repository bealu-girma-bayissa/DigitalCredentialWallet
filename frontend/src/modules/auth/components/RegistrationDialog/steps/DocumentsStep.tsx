import { Label } from '@/components/ui/label';

interface DocumentsStepProps {
  onFileSelect: (docType: string, file: File) => void;
}

export function DocumentsStep({ onFileSelect }: DocumentsStepProps) {
  const documentTypes = ['business_license', 'authorization_letter', 'registration_certificate'];

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Upload required documents (optional)</p>
      {documentTypes.map((docType) => (
        <div key={docType} className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#009A44] transition">
          <Label className="text-sm font-semibold capitalize">{docType.replace(/_/g, ' ')}</Label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="mt-2 w-full"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                onFileSelect(docType, e.target.files[0]);
              }
            }}
          />
        </div>
      ))}
    </div>
  );
}
