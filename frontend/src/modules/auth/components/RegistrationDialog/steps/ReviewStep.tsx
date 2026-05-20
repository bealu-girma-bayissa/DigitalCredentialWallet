import { CheckCircle2 } from 'lucide-react';

interface ReviewStepProps {
  organizationName: string;
}

export function ReviewStep({ organizationName }: ReviewStepProps) {
  return (
    <div className="space-y-4 text-center">
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-900">
        Your application has been submitted successfully! Our team will review it and contact you soon.
      </div>
      <div className="flex items-center justify-center">
        <CheckCircle2 className="w-16 h-16 text-green-600" />
      </div>
      <p className="text-gray-600">
        You will receive an email confirmation shortly. Check your inbox for updates on your application status.
      </p>
      <p className="text-sm text-gray-500">
        Organization: <strong>{organizationName}</strong>
      </p>
    </div>
  );
}
