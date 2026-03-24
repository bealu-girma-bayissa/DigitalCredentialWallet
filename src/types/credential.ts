export interface CredentialSubject {
  id?: string;
  [key: string]: unknown;
}

/** Local status shape returned inline in a W3C VC credentialStatus field */
export interface LocalCredentialStatus {
  id: string;
  type: string;
}

export interface VerifiableCredential {
  '@context': string | string[];
  id: string;
  type: string | string[];
  issuer: string | { id: string; [key: string]: unknown };
  issuanceDate: string;
  expirationDate?: string;
  credentialSubject: CredentialSubject;
  credentialStatus?: LocalCredentialStatus;
  proof?: CredentialProof;
  [key: string]: unknown;
}

export interface CredentialProof {
  type: string;
  created: string;
  verificationMethod: string;
  proofPurpose: string;
  jws?: string;
  proofValue?: string;
}

export interface StoredCredential {
  id: string;
  rawCredential: VerifiableCredential;
  addedAt: number;
  lastAccessed: number;
  isFavorite: boolean;
  tags: string[];
  status: 'verified' | 'pending' | 'expired';
}

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  icon: string;
  iconColor: string;
  credentialId?: string;
}