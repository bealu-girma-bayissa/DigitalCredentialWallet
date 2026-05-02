export interface ApiKey {
  id: string;
  name: string;
  key: string;
  prefix: string;
  created_at: string;
  last_used_at?: string;
  expires_at?: string;
  is_active: boolean;
  permissions: string[];
}

export interface CreateApiKeyPayload {
  name: string;
  expires_in_days?: number;
  permissions?: string[];
}

export interface ApiKeyUsage {
  api_key_id: string;
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  last_request_at?: string;
}
