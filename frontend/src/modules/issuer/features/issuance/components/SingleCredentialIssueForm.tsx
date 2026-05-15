/**
 * Single Credential Issuance Form Component
 */

import React, { useState, useCallback } from 'react';
import type { CredentialTemplate, IssuanceFormData } from '../template-issuance.types';

interface SingleCredentialIssueFormProps {
  template: CredentialTemplate;
  onSubmit: (data: IssuanceFormData) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
}

export const SingleCredentialIssueForm: React.FC<SingleCredentialIssueFormProps> = ({
  template,
  onSubmit,
  isLoading = false,
  error = null,
}) => {
  const [formData, setFormData] = useState<IssuanceFormData>({
    holderEmail: '',
    fieldValues: {},
    expiryDays: undefined,
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      holderEmail: e.target.value,
    }));
    if (validationErrors.holderEmail) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.holderEmail;
        return newErrors;
      });
    }
  }, [validationErrors]);

  const handleFieldChange = useCallback((fieldName: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      fieldValues: {
        ...prev.fieldValues,
        [fieldName]: value,
      },
    }));
    if (validationErrors[fieldName]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  }, [validationErrors]);

  const handleExpiryChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseInt(e.target.value, 10) : undefined;
    setFormData((prev) => ({
      ...prev,
      expiryDays: value,
    }));
  }, []);

  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    // Validate email
    if (!formData.holderEmail) {
      errors.holderEmail = 'Holder email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.holderEmail)) {
      errors.holderEmail = 'Invalid email format';
    }

    // Validate required fields
    template.fields.forEach((field) => {
      if (field.is_required && !formData.fieldValues[field.field_name]) {
        errors[field.field_name] = `${field.label} is required`;
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData, template.fields]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm()) {
        return;
      }

      try {
        await onSubmit(formData);
        // Reset form on success
        setFormData({
          holderEmail: '',
          fieldValues: {},
          expiryDays: undefined,
        });
      } catch (err) {
        // Error is handled by parent component
      }
    },
    [formData, validateForm, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}

      {/* Holder Email */}
      <div>
        <label htmlFor="holderEmail" className="block text-sm font-medium text-gray-700">
          Holder Email *
        </label>
        <input
          type="email"
          id="holderEmail"
          value={formData.holderEmail}
          onChange={handleEmailChange}
          disabled={isLoading}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="holder@example.com"
        />
        {validationErrors.holderEmail && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.holderEmail}</p>
        )}
      </div>

      {/* Template Fields */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-900">Credential Fields</h3>
        {template.fields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.field_name} className="block text-sm font-medium text-gray-700">
              {field.label}
              {field.is_required && <span className="text-red-500">*</span>}
            </label>

            {field.field_type === 'text' && (
              <input
                type="text"
                id={field.field_name}
                value={formData.fieldValues[field.field_name] || ''}
                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                disabled={isLoading}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
                placeholder={field.default_value}
              />
            )}

            {field.field_type === 'number' && (
              <input
                type="number"
                id={field.field_name}
                value={formData.fieldValues[field.field_name] || ''}
                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                disabled={isLoading}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
              />
            )}

            {field.field_type === 'date' && (
              <input
                type="date"
                id={field.field_name}
                value={formData.fieldValues[field.field_name] || ''}
                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                disabled={isLoading}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
              />
            )}

            {field.field_type === 'dropdown' && (
              <select
                id={field.field_name}
                value={formData.fieldValues[field.field_name] || ''}
                onChange={(e) => handleFieldChange(field.field_name, e.target.value)}
                disabled={isLoading}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select an option</option>
                {field.dropdown_options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}

            {validationErrors[field.field_name] && (
              <p className="mt-1 text-sm text-red-600">{validationErrors[field.field_name]}</p>
            )}
          </div>
        ))}
      </div>

      {/* Expiry Days */}
      <div>
        <label htmlFor="expiryDays" className="block text-sm font-medium text-gray-700">
          Expiry Days (optional)
        </label>
        <input
          type="number"
          id="expiryDays"
          value={formData.expiryDays || ''}
          onChange={handleExpiryChange}
          disabled={isLoading}
          min="1"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="Leave empty for no expiry"
        />
        <p className="mt-1 text-xs text-gray-500">Number of days until credential expires</p>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? 'Issuing...' : 'Issue Credential'}
        </button>
      </div>
    </form>
  );
};
