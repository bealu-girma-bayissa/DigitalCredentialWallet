export interface CredentialRequest {
  id: string;
  holder: string;
  submission_method: string;
  organization: any;
  credential_type: any;
  credential_option?: any;
  credential_schema?: any;
  identity_claims: Record<string, unknown>;
  additional_claims: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected' | 'issued';
  credential?: string;
  reviewed_by?: string;
  created_at: string;
  updated_at: string;
  
  // UI extended fields
  holder_id?: string;
  holder_name?: string;
  submitted_data?: Record<string, any>;
}

export interface RequestFilters {
  status?: 'pending' | 'approved' | 'rejected' | 'issued';
  credential_type?: string;
}
