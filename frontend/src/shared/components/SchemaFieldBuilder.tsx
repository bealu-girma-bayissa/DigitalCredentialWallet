import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Plus, Trash2, Code, LayoutList, AlertCircle } from 'lucide-react';

interface Field {
  id: string;
  name: string;
  type: string;
  required: boolean;
}

interface SchemaFieldBuilderProps {
  value: any;
  onChange: (value: any) => void;
  mode?: 'standard' | 'fields-array'; // standard: object/properties, fields-array: { fields: [] }
}

export const SchemaFieldBuilder: React.FC<SchemaFieldBuilderProps> = ({ 
  value, 
  onChange, 
  mode = 'standard' 
}) => {
  const [isAdvanced, setIsAdvanced] = useState(false);
  const [fields, setFields] = useState<Field[]>([]);
  const [jsonText, setJsonText] = useState('');
  
  // Use a ref to track the last value we sent to the parent to avoid infinite loops
  const lastValueRef = React.useRef<string>('');

  // Sync internal state with external value ONLY when value change comes from outside
  useEffect(() => {
    const stringifiedValue = JSON.stringify(value);
    
    // If we are in advanced mode, just sync the text
    if (isAdvanced) {
      setJsonText(JSON.stringify(value, null, 2) || '');
      return;
    }

    // If the value hasn't actually changed from our perspective, don't re-sync
    if (stringifiedValue === lastValueRef.current) {
      return;
    }

    try {
      const internalFields: Field[] = [];
      
      if (mode === 'standard') {
        const properties = value?.properties || {};
        const required = value?.required || [];
        
        Object.entries(properties).forEach(([name, config]: [string, any]) => {
          internalFields.push({
            id: Math.random().toString(36).substr(2, 9),
            name,
            type: config.type || 'string',
            required: required.includes(name)
          });
        });
      } else {
        const fieldsList = value?.fields || [];
        fieldsList.forEach((f: any) => {
          internalFields.push({
            id: Math.random().toString(36).substr(2, 9),
            name: f.name,
            type: f.type || 'string',
            required: !!f.required
          });
        });
      }
      
      setFields(internalFields);
      lastValueRef.current = stringifiedValue;
    } catch (e) {
      console.error('Failed to parse schema for builder', e);
    }
  }, [value, mode, isAdvanced]);

  const updateExternal = (updatedFields: Field[]) => {
    let result: any;
    
    if (mode === 'standard') {
      const properties: Record<string, { type: string }> = {};
      const required: string[] = [];
      
      updatedFields.forEach(f => {
        if (!f.name) return; // Still filter for validity, but useEffect won't wipe local state now
        properties[f.name] = { type: f.type };
        if (f.required) required.push(f.name);
      });
      
      result = {
        type: 'object',
        properties,
        required
      };
    } else {
      result = {
        fields: updatedFields
          .filter(f => f.name) // Filter for validity
          .map(f => ({
            name: f.name,
            type: f.type,
            required: f.required
          }))
      };
    }
    
    const stringifiedResult = JSON.stringify(result);
    lastValueRef.current = stringifiedResult;
    onChange(result);
  };

  const addField = () => {
    const newFields = [
      ...fields,
      { id: Math.random().toString(36).substr(2, 9), name: '', type: 'string', required: false }
    ];
    setFields(newFields);
    updateExternal(newFields);
  };

  const removeField = (id: string) => {
    const newFields = fields.filter(f => f.id !== id);
    setFields(newFields);
    updateExternal(newFields);
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    const newFields = fields.map(f => f.id === id ? { ...f, ...updates } : f);
    setFields(newFields);
    updateExternal(newFields);
  };

  const handleJsonChange = (val: string) => {
    setJsonText(val);
    try {
      const parsed = JSON.parse(val);
      onChange(parsed);
    } catch (e) {
      // Invalid JSON, wait for user to fix
    }
  };

  if (isAdvanced) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between mb-2">
          <Label className="flex items-center gap-2">
            <Code className="h-4 w-4" />
            JSON Source Editor
          </Label>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsAdvanced(false)}
            className="text-[#009A44]"
          >
            <LayoutList className="h-4 w-4 mr-2" />
            Switch to Visual Builder
          </Button>
        </div>
        <Textarea
          value={jsonText}
          onChange={(e) => handleJsonChange(e.target.value)}
          rows={10}
          className="font-mono text-sm"
        />
        <p className="text-[10px] text-gray-500 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Advanced mode allows direct structural manipulation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 border rounded-xl p-4 bg-gray-50/50">
      <div className="flex items-center justify-between mb-2">
        <Label>Credential Fields (Schema)</Label>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setIsAdvanced(true)}
          className="text-gray-500"
        >
          <Code className="h-4 w-4 mr-2" />
          Advanced Mode (JSON)
        </Button>
      </div>

      <div className="space-y-3">
        {fields.map((field) => (
          <div key={field.id} className="flex flex-col sm:flex-row items-start sm:items-end gap-3 bg-white p-3 rounded-lg border shadow-sm">
            <div className="flex-1 w-full space-y-1">
              <Label className="text-[10px] uppercase text-gray-400">Field Name</Label>
              <Input
                placeholder="e.g. employee_id"
                value={field.name}
                onChange={(e) => updateField(field.id, { name: e.target.value })}
                className="h-9"
              />
            </div>

            <div className="w-full sm:w-32 space-y-1">
              <Label className="text-[10px] uppercase text-gray-400">Data Type</Label>
              <Select 
                value={field.type} 
                onValueChange={(val) => updateField(field.id, { type: val })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="string">String</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="boolean">Boolean</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 h-9 px-2">
              <Checkbox
                id={`req-${field.id}`}
                checked={field.required}
                onCheckedChange={(checked) => updateField(field.id, { required: !!checked })}
              />
              <label htmlFor={`req-${field.id}`} className="text-xs font-medium text-gray-600">
                Required
              </label>
            </div>

            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9 text-destructive hover:bg-destructive/10"
              onClick={() => removeField(field.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        {fields.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg bg-white">
            <p className="text-sm text-gray-400">No fields defined yet.</p>
          </div>
        )}

        <Button 
          type="button" 
          variant="outline" 
          className="w-full border-dashed border-2 hover:border-[#009A44] hover:text-[#009A44]"
          onClick={addField}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Attribute Field
        </Button>
      </div>
    </div>
  );
};
