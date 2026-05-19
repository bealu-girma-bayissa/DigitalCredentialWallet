import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/shared/utils/cn';

interface Field {
  name: string;
  label?: string;
  type: string;
  required?: boolean;
}

interface IssuanceFormProps {
  schema: {
    type?: string;
    properties?: Record<string, { type: string }>;
    required?: string[];
    fields?: Field[];
  };
  values: Record<string, any>;
  onChange: (values: Record<string, any>) => void;
  errors?: Record<string, string>;
}

export const IssuanceForm: React.FC<IssuanceFormProps> = ({ schema, values, onChange, errors }) => {
  const handleFieldChange = (key: string, value: any) => {
    onChange({
      ...values,
      [key]: value,
    });
  };

  // Determine if we are using the standard JSON schema or the fields array format
  const isFieldsArray = !!schema?.fields && Array.isArray(schema.fields);
  const fields = isFieldsArray 
    ? schema.fields!.map((f: any) => ({
        name: f.field_name || f.name,
        label: f.label || (f.field_name || f.name).replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
        type: f.field_type || f.type || 'string',
        required: typeof f.is_required === 'boolean' ? f.is_required : f.required
      }))
    : Object.entries(schema?.properties || {}).map(([key, config]) => ({
        name: key,
        label: key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
        type: config.type,
        required: schema?.required?.includes(key)
      }));

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {fields.map((field) => {
          const key = field.name;
          const isRequired = field.required;
          const error = errors?.[key];

          return (
            <div key={key} className="space-y-1.5 sm:space-y-2">
              <Label htmlFor={key} className="flex items-center gap-1 text-xs sm:text-sm">
                {field.label}
                {isRequired && <span className="text-destructive">*</span>}
              </Label>

              {(field.type === 'string' || field.type === 'date') && (
                <Input
                  id={key}
                  type={field.type === 'date' ? 'date' : 'text'}
                  value={values[key] || ''}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  placeholder={`Enter ${field.label}`}
                  className={cn("h-10 sm:h-11 text-sm", error ? 'border-destructive' : '')}
                />
              )}

              {field.type === 'number' && (
                <Input
                  id={key}
                  type="number"
                  value={values[key] || ''}
                  onChange={(e) => handleFieldChange(key, e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder={`Enter ${field.label}`}
                  className={cn("h-10 sm:h-11 text-sm", error ? 'border-destructive' : '')}
                />
              )}

              {field.type === 'boolean' && (
                <div className="flex items-center space-x-2 pt-1 sm:pt-2">
                  <Checkbox
                    id={key}
                    checked={!!values[key]}
                    onCheckedChange={(checked) => handleFieldChange(key, checked)}
                  />
                  <label htmlFor={key} className="text-xs sm:text-sm text-gray-500">
                    Enable this field
                  </label>
                </div>
              )}

              {/* Catch-all for other types or deep objects as fallback */}
              {field.type === 'object' && (
                <Textarea
                  id={key}
                  value={typeof values[key] === 'object' ? JSON.stringify(values[key], null, 2) : values[key] || ''}
                  onChange={(e) => {
                    try {
                      const json = JSON.parse(e.target.value);
                      handleFieldChange(key, json);
                    } catch (err) {
                      handleFieldChange(key, e.target.value);
                    }
                  }}
                  placeholder={`Enter JSON for ${field.label}`}
                  rows={4}
                  className="text-sm"
                />
              )}

              {error && <p className="text-[10px] sm:text-xs text-destructive">{error}</p>}
            </div>
          );
        })}
      </div>

      {fields.length === 0 && (
        <div className="text-center py-6 sm:py-8 border-2 border-dashed rounded-lg">
          <p className="text-xs sm:text-sm text-gray-500">This template has no claims defined.</p>
        </div>
      )}
    </div>
  );
};
