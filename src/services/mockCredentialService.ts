import { Credential, CredentialRequest, VerificationResponse } from './api/walletApi';
import { qrCodeService } from './qrCodeService';

// Mock credentials data for demo
const MOCK_CREDENTIALS: Credential[] = [
  {
    id: 'cred-001',
    issuer_did: 'did:example:issuer-gov-aa',
    holder_did: 'did:example:holder-001',
    credential_type: 'Government ID',
    credential_data: {
      name: 'John Doe',
      id_number: 'GOV123456',
      issue_date: '2023-01-15',
      expiry_date: '2028-01-15',
      issuing_authority: 'Addis Ababa City Administration',
    },
    signature: 'mock-signature-gov-001',
    status: 'ACTIVE',
    issued_at: '2023-01-15T10:00:00Z',
    expires_at: '2028-01-15T10:00:00Z',
  },
  {
    id: 'cred-002',
    issuer_did: 'did:example:issuer-gov-moe',
    holder_did: 'did:example:holder-001',
    credential_type: 'Driver License',
    credential_data: {
      name: 'John Doe',
      license_number: 'DL789012',
      class: 'C',
      issue_date: '2022-06-20',
      expiry_date: '2027-06-20',
      issuing_authority: 'Federal Ministry of Transport',
    },
    signature: 'mock-signature-gov-002',
    status: 'ACTIVE',
    issued_at: '2022-06-20T14:30:00Z',
    expires_at: '2027-06-20T14:30:00Z',
  },
  {
    id: 'cred-003',
    issuer_did: 'did:example:issuer-emp-ethiopian-airlines',
    holder_did: 'did:example:holder-001',
    credential_type: 'Employment Proof',
    credential_data: {
      employee_name: 'John Doe',
      employee_id: 'EMP-2023-456',
      position: 'Software Engineer',
      department: 'Engineering',
      start_date: '2023-03-01',
      employer: 'Ethiopian Airlines',
    },
    signature: 'mock-signature-acme-001',
    status: 'ACTIVE',
    issued_at: '2023-03-01T09:00:00Z',
    expires_at: '2026-03-01T09:00:00Z',
  },
  {
    id: 'cred-004',
    issuer_did: 'did:example:issuer-edu-aau-4kilo',
    holder_did: 'did:example:holder-001',
    credential_type: 'University Degree',
    credential_data: {
      student_name: 'John Doe',
      degree: 'Bachelor of Science',
      major: 'Computer Science',
      graduation_date: '2020-05-15',
      gpa: '3.8',
      university: 'Addis Ababa University',
    },
    signature: 'mock-signature-uni-001',
    status: 'ACTIVE',
    issued_at: '2020-05-15T16:00:00Z',
    expires_at: '2030-05-15T16:00:00Z',
  },
  {
    id: 'cred-005',
    issuer_did: 'did:example:issuer-bank-cbe',
    holder_did: 'did:example:holder-001',
    credential_type: 'Bank Account Verification',
    credential_data: {
      account_holder: 'John Doe',
      account_number: '****1234',
      account_type: 'Checking',
      verified_date: '2023-08-10',
      bank_name: 'Commercial Bank of Ethiopia',
    },
    signature: 'mock-signature-bank-001',
    status: 'ACTIVE',
    issued_at: '2023-08-10T11:20:00Z',
    expires_at: '2025-08-10T11:20:00Z',
  },
];

const MOCK_PENDING_REQUESTS: CredentialRequest[] = [
  {
    id: 'req-001',
    holder_did: 'did:example:holder-001',
    issuer_did: 'did:example:issuer-health',
    credential_type: 'Health Insurance',
    request_data: {
      policy_number: 'HI-2024-789',
      coverage_type: 'Family',
    },
    status: 'PENDING',
    created_at: '2024-01-10T08:00:00Z',
  },
];

class MockCredentialService {
  // Get credentials for a holder
  async getHolderCredentials(holderDid: string): Promise<Credential[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return MOCK_CREDENTIALS.filter(cred => cred.holder_did === holderDid);
  }

  // Get credentials by status
  async getCredentialsByStatus(holderDid: string, status: 'ACTIVE' | 'REVOKED'): Promise<Credential[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return MOCK_CREDENTIALS.filter(
      cred => cred.holder_did === holderDid && cred.status === status
    );
  }

  // Request a new credential
  async requestCredential(request: Omit<CredentialRequest, 'id' | 'status' | 'created_at'>): Promise<CredentialRequest> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newRequest: CredentialRequest = {
      ...request,
      id: `req-${Date.now()}`,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    
    MOCK_PENDING_REQUESTS.push(newRequest);
    return newRequest;
  }

  // Get pending credential requests
  async getPendingRequests(holderDid: string): Promise<CredentialRequest[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return MOCK_PENDING_REQUESTS.filter(req => req.holder_did === holderDid);
  }

  // Verify a credential
  async verifyCredential(credentialId: string, verifierDid: string): Promise<VerificationResponse> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const credential = MOCK_CREDENTIALS.find(cred => cred.id === credentialId);
    
    if (!credential) {
      return {
        is_valid: false,
        reason: 'Credential not found',
      };
    }
    
    if (credential.status === 'REVOKED') {
      return {
        is_valid: false,
        reason: 'Credential has been revoked',
      };
    }
    
    return {
      is_valid: true,
      reason: 'Credential is valid and active',
    };
  }

  // Share a credential (returns shareable data)
  async shareCredential(credentialId: string): Promise<{ shareUrl: string; qrCode: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const credential = MOCK_CREDENTIALS.find(cred => cred.id === credentialId);
    
    if (!credential) {
      throw new Error('Credential not found');
    }
    
    const shareUrl = `vcwallet://verify/${credential.id}`;
    const qrCode = qrCodeService.generateCredentialQRCode(
      credential.id,
      credential.credential_type,
      credential.holder_did
    );
    
    return { shareUrl, qrCode };
  }
}

export const mockCredentialService = new MockCredentialService();
