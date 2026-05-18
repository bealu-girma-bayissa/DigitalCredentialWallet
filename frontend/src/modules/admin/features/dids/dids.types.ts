/**
 * DIDs Management Types
 * 
 * Matches backend DID model:
 * - DID: id, did_string, method, owner_organization, owner_user, is_published,
 *        publication_url, published_at, metadata, created_at, updated_at
 * - DIDDocument: id, did, version, document_json, is_published, keys[], created_at
 * - DIDKey: id, key_id, key_type, public_key_pem, purposes[], is_active, created_at
 */

export interface DIDKey {
  id: string;
  key_id: string;
  key_type: 'Ed25519VerificationKey2020' | 'EcdsaSecp256k1VerificationKey2019' | 'RsaVerificationKey2018';
  public_key_pem: string;
  purposes: string[];
  is_active: boolean;
  created_at: string;
  revoked_at: string | null;
}

export interface DIDDocument {
  id: string;
  did: string;
  version: string;
  document_json: Record<string, any>;
  is_published: boolean;
  published_at: string | null;
  keys: DIDKey[];
  created_at: string;
  updated_at: string;
}

export interface DID {
  id: string;
  did_string: string;
  method: 'key' | 'web' | 'ion' | 'ethr';
  owner_organization: string | null;
  owner_user: string | null;
  is_published: boolean;
  is_active: boolean;  // derived from is_published
  publication_url: string | null;
  published_at: string | null;
  document: DIDDocument | null;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface DIDCreatePayload {
  method: 'key' | 'web';
  wallet_id?: string;
}

export interface DIDIssuerCreatePayload {
  organization_id: string;
  method: 'web' | 'ion';
  domain?: string;
}

export interface DIDGenerateResponse {
  did: DID;
  public_key: string;
  private_key: string;
  message: string;
}

export interface DIDPublishResponse {
  did: string;
  url: string;
  timestamp: string;
  message: string;
}

export interface DIDResolveResponse {
  did: string;
  document: Record<string, any>;
}

export interface DIDMetadata {
  did_string: string;
  method: string;
  owner_organization: string | null;
  owner_user: string | null;
  is_published: boolean;
  publication_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}