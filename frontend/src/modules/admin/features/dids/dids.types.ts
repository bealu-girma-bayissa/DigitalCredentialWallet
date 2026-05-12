/**
 * DIDs Management Types
 */

export interface DID {
  id: string;
  did: string;
  method: 'key' | 'web' | 'ion' | 'ethr';
  holder: string;
  holder_id: string;
  wallet_name?: string;
  is_primary: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  public_key?: string;
  metadata?: Record<string, any>;
}

export interface DIDCreatePayload {
  method: 'key' | 'web';
  wallet_id?: string;
}