/**
 * Bulk Credential Issuance Form Component
 */

import React, { useState, useCallback } from 'react';
import type { CredentialTemplate, BulkIssuanceFormData } from '../template-issuance.types';

interface BulkCredentialIssueFormProps {
  template: CredentialTemplate;
  onValidate: (csvFile: File) => Promise<any>;
  onSubmit: (data: BulkIssuanceFormData) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
}

export const BulkCredentialIssueForm: React.FC<BulkCredentialIssueFormProps> = ({
  template,
  onValidate,
  onSubmit,
  isLoading = false,
  error = null,
}) => {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [expiryDays, setExpiryDays] = useState<number | undefined>();
  const [isValidating, setIsValidating] = useState(false);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      setValidationResult(null);
      setValidationError(null);
    }
  }, []);

  const handleValidate = useCallback(async () => {
    if (!csvFile) {
      setValidationError('Please select a CSV file');
      return;
    }

    try {
      setIsValidating(true);
      setValidationError(null);
      const result = await onValidate(csvFile);
      setValidationResult(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Validation failed';
      setValidationError(errorMessage);
    } finally {
      setIsValidating(false);
    }
  }, [csvFile, onValidate]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!csvFile) {
        setValidationError('Please select a CSV file');
        return;
      }

      if (!validationResult?.valid) {
        setValidationError('Please validate the CSV file first');
        return;
      }

      try {
        await onSubmit({
          csvFile: csvFile,
          expiryDays: expiryDays,
        });
        // Reset form on success
        setCsvFile(null);
        setValidationResult(null);
        setExpiryDays(undefined);
      } catch (err) {
        // Error is handled by parent component
      }
    },
    [csvFile, validationResult, expiryDays, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}

      {validationError && (
        <div className="rounded-md bg-yellow-50 p-4">
          <p className="text-sm font-medium text-yellow-800">{validationError}</p>
        </div>
      )}

      {/* CSV File Upload */}
      <div>
        <label htmlFor="csvFile" className="block text-sm font-medium text-gray-700">
          CSV File *
        </label>
        <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 py-10">
          <div className="space-y-1 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20a4 4 0 004 4h24a4 4 0 004-4V20m-8-12l-4-4m0 0l-4 4m4-4v12"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="csvFile"
                className="relative cursor-pointer rounded-md bg-white font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2"
              >
                <span>Upload a file</span>
                <input
                  id="csvFile"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  disabled={isLoading || isValidating}
                  className="sr-only"
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">CSV file only</p>
          </div>
        </div>
        {csvFile && (
          <p className="mt-2 text-sm text-gray-600">
            Selected: <span className="font-medium">{csvFile.name}</span>
          </p>
        )}
      </div>

      {/* CSV Format Help */}
      <div className="rounded-md bg-blue-50 p-4">
        <h4 className="text-sm font-medium text-blue-900">CSV Format</h4>
        <p className="mt-2 text-sm text-blue-700">
          First column must be <code className="font-mono">holder_email</code>. Required fields:
        </p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-blue-700">
          {template.fields
            .filter((f) => f.is_required)
            .map((f) => (
              <li key={f.id}>
                <code className="font-mono">{f.field_name}</code> ({f.label})
              </li>
            ))}
        </ul>
      </div>

      {/* Validation Result */}
      {validationResult && (
        <div className="rounded-md bg-green-50 p-4">
          <h4 className="text-sm font-medium text-green-900">Validation Successful</h4>
          <div className="mt-2 space-y-1 text-sm text-green-700">
            <p>Rows to process: <span className="font-medium">{validationResult.row_count}</span></p>
            <p>Template fields: <span className="font-medium">{validationResult.template_fields.join(', ')}</span></p>
          </div>
        </div>
      )}

      {/* Validate Button */}
      {!validationResult && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleValidate}
            disabled={!csvFile || isLoading || isValidating}
            className="inline-flex items-center justify-center rounded-md bg-gray-600 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-700 disabled:bg-gray-400"
          >
            {isValidating ? 'Validating...' : 'Validate CSV'}
          </button>
        </div>
      )}

      {/* Expiry Days */}
      {validationResult && (
        <div>
          <label htmlFor="expiryDays" className="block text-sm font-medium text-gray-700">
            Expiry Days (optional)
          </label>
          <input
            type="number"
            id="expiryDays"
            value={expiryDays || ''}
            onChange={(e) => setExpiryDays(e.target.value ? parseInt(e.target.value, 10) : undefined)}
            disabled={isLoading}
            min="1"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
            placeholder="Leave empty for no expiry"
          />
          <p className="mt-1 text-xs text-gray-500">Number of days until credentials expire</p>
        </div>
      )}

      {/* Submit Button */}
      {validationResult && (
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setCsvFile(null);
              setValidationResult(null);
            }}
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isLoading ? 'Issuing...' : `Issue ${validationResult.row_count} Credentials`}
          </button>
        </div>
      )}
    </form>
  );
};
