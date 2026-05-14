import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../credentials', () => ({
  credentialService: {
    getStoredCredentials: vi.fn(),
    saveCredential: vi.fn(),
  },
}));

vi.mock('../credentials/credentialApi', () => ({
  credentialApi: {
    getCredential: vi.fn(),
  },
}));

vi.mock('../errorHandling/backgroundSyncErrorHandler', () => ({
  backgroundSyncErrorHandler: {
    handleError: vi.fn(),
  },
}));

import { credentialService } from '../credentials';
import { credentialApi } from '../credentials/credentialApi';
import { CredentialSync } from './credentialSync';

describe('CredentialSync', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('updates local credential status from backend state', async () => {
    vi.mocked(credentialService.getStoredCredentials).mockResolvedValue([
      {
        id: 'cred-1',
        status: 'ACTIVE',
      },
    ] as any);
    vi.mocked(credentialApi.getCredential).mockResolvedValue({ status: 'revoked' });
    vi.mocked(credentialService.saveCredential).mockResolvedValue(undefined);

    const sync = new CredentialSync();
    const updated = await sync.sync({} as any);

    expect(updated).toBe(1);
    expect(credentialService.saveCredential).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'cred-1', status: 'REVOKED' })
    );
  });
});
