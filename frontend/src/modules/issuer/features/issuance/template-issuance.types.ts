/**
 * Template-based Credential Issuance Types
 */

export interface TemplateField {
  id: string;
  field_name: string;
  label: string;
  field_type: 'text' | 'number' | 'date' | 'dropdown';
  is_required: boolean;
  default_value?: string;
  dropdown_options?: string[];
  position?: Record<string, any>;
  order: number;
}

export interface CredentialTemplate {
  id: string;
  name: string;
  description: string;
  template_type: 'certificate' | 'academic' | 'award' | 'membership' | 'attendance' | 'custom';
  orientation: 'portrait' | 'landscape' | 'card';
  background_image_url?: string;
  background_preset?: string;
  font_style: 'default' | 'serif' | 'sans-serif' | 'monospace';
  border_style: 'none' | 'solid' | 'dashed' | 'decorative';
  accent_color: string;
  title: string;
  body_text: string;
  logo_position?: Record<string, any>;
  seal_position?: Record<string, any>;
  qr_code_position?: Record<string, any>;
  signature_position?: Record<string, any>;
  is_active: boolean;
  fields: TemplateField[];
  created_at: string;
  updated_at: string;
}

export interface IssuanceFormData {
  holderEmail: string;
  fieldValues: Record<string, any>;
  expiryDays?: number;
  reason?: string;
}

export interface BulkIssuanceFormData {
  csvFile: File;
  expiryDays?: number;
}

export interface IssuanceResult {
  success: boolean;
  credentialId?: string;
  error?: string;
  message: string;
}

export interface BulkIssuanceProgress {
  total: number;
  processed: number;
  successful: number;
  failed: number;
  percentage: number;
}

export interface CredentialStatus {
  id: string;
  status: 'active' | 'revoked' | 'expired';
  issuedAt: string;
  expiresAt?: string;
  revokedAt?: string;
  revokedBy?: string;
  revocationReason?: string;
}

export interface IssuanceFilter {
  templateId?: string;
  status?: 'active' | 'revoked' | 'expired';
  startDate?: string;
  endDate?: string;
  holderEmail?: string;
}

export interface IssuanceStatistics {
  totalIssued: number;
  activeCount: number;
  revokedCount: number;
  expiredCount: number;
  revocationRate: number;
  activeRate: number;
}

export interface TemplateIssuanceState {
  templates: CredentialTemplate[];
  selectedTemplate: CredentialTemplate | null;
  issuedCredentials: any[];
  isLoading: boolean;
  error: string | null;
  success: string | null;
  statistics: IssuanceStatistics | null;
}
