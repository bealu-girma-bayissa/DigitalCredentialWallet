import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Link, QrCode, ArrowRight, Shield } from 'lucide-react';

interface ManualEntryTabProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isProcessing?: boolean;
  error?: string;
}

export function ManualEntryTab({ value, onChange, onSubmit, isProcessing, error }: ManualEntryTabProps) {
  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50">
            <Link className="w-4 h-4 text-blue-600" />
          </div>
          <Label className="text-sm font-semibold text-gray-700">
            Enter Verification Link or ID
          </Label>
        </div>
        
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
            <QrCode className="w-5 h-5" />
          </div>
          <textarea
            placeholder="Paste the link or ID from the holder's credential..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={isProcessing}
            className="w-full min-h-[100px] pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-xl text-sm font-mono text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
            style={{ lineHeight: '1.6' }}
          />
          {/* Clear button */}
          {value && (
            <button
              onClick={() => onChange('')}
              className="absolute right-3 top-3 p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Helper badges */}
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-medium text-gray-500">
            <Shield className="w-3 h-3 text-green-500" />
            UUID format accepted
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-medium text-gray-500">
            <Link className="w-3 h-3 text-blue-500" />
            Full URLs supported
          </span>
        </div>
      </div>

      {/* Character count and format hint */}
      <div className="flex items-center justify-between text-xs text-gray-400 px-1">
        <span>{value.length} character{value.length !== 1 ? 's' : ''}</span>
        {value && !value.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i) && (
          <span className="text-amber-500 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            No UUID detected
          </span>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="p-1 rounded-full bg-red-100 flex-shrink-0">
            <AlertCircle className="h-4 w-4 text-red-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">Verification Failed</p>
            <p className="text-sm text-red-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Submit button */}
      <Button
        onClick={onSubmit}
        disabled={!value.trim() || isProcessing}
        className="w-full h-12 rounded-xl bg-[#009A44] hover:bg-[#007a36] text-white font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Verifying...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            Verify Credential
            <ArrowRight className="w-4 h-4" />
          </span>
        )}
      </Button>
    </div>
  );
}