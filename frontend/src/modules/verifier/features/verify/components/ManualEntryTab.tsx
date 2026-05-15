import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle } from 'lucide-react';

interface ManualEntryTabProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isProcessing?: boolean;
  error?: string;
}

export function ManualEntryTab({ value, onChange, onSubmit, isProcessing, error }: ManualEntryTabProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-semibold text-gray-700 mb-2 block">
          Presentation ID or URL
        </Label>
        <Textarea
          placeholder="Paste the presentation ID or verification URL here..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isProcessing}
          className="min-h-24 font-mono text-sm"
        />
        <p className="text-xs text-gray-500 mt-2">
          Accepts UUID format or full verification URL
        </p>
      </div>

      {error && (
        <div className="flex gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <Button
        onClick={onSubmit}
        disabled={!value.trim() || isProcessing}
        className="w-full bg-[#009A44] hover:bg-[#007a36] text-gray-900"
      >
        {isProcessing ? 'Verifying...' : 'Verify Credential'}
      </Button>
    </div>
  );
}
