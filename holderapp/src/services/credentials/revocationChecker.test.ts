import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { DecentralizedCredential } from '@/src/types/credential';

vi.mock('./credentialApi', () => ({
  credentialApi: {
    getCredential: vi.fn(),
  },
}));

vi.mock('../storage', () => ({
  storageService: {
    retrieveData: vi.fn(),
    storeData: vi.fn(),
    deleteData: vi.fn(),
  },
}));

import { credentialApi } from './credentialApi';
import { storageService } from '../storage';
import { checkRevocationStatus, validateCredentialForSharing } from './revocationChecker';

const credential = {
  id: 'cred-1',
  type: 'TestCredential',
  holder_did: 'did:key:test',
  credential_jwt: 'jwt',
  render_metadata: {
    title: 'Test',
    issuer_name: 'Issuer',
    visual: {},
  },
  fields: [],
  received_at: new Date().toISOString(),
  expires_at: null,
  status: 'ACTIVE',
  local_metadata: {
    sync_status: 'SYNCHRONIZED',
    last_sync_at: new Date().toISOString(),
    is_biometric_required: false,
  },
} satisfies DecentralizedCredential;

describe('revocationChecker', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(storageService.retrieveData).mockResolvedValue(null);
    vi.mocked(storageService.storeData).mockResolvedValue(undefined);
  });

  it('marks credentials revoked when issuer says revoked', async () => {
    vi.mocked(credentialApi.getCredential).mockResolvedValue({ status: 'revoked' });

    await expect(checkRevocationStatus(credential)).resolves.toMatchObject({
      isRevoked: true,
      source: 'issuer',
    });
  });

  it('blocks sharing when status cannot be verified online or from cache', async () => {
    vi.mocked(credentialApi.getCredential).mockRejectedValue(new Error('offline'));

    await expect(validateCredentialForSharing(credential)).resolves.toEqual({
      valid: false,
      reason: 'Unable to verify credential status while offline. Reconnect before sharing.',
    });
  });
});
