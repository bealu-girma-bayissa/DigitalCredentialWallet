import { describe, expect, it } from 'vitest';

describe('frontend smoke imports', () => {
  it('loads auth page modules', async () => {
    const module = await import('@/pages/auth/IssuerLandingPage');
    expect(module.IssuerLandingPage).toBeTypeOf('function');
  });

  it('loads verification page modules', async () => {
    const module = await import('@/pages/verifier/VerifyCredentialPage');
    expect(module.VerifyCredentialPage).toBeTypeOf('function');
  });

  it('loads admin key pages', async () => {
    const didsPage = await import('@/pages/admin/DIDsPage');
    const trustRegistryPage = await import('@/pages/admin/TrustRegistryPage');

    expect(didsPage.AdminDIDsPage).toBeTypeOf('function');
    expect(trustRegistryPage.AdminTrustRegistryPage).toBeTypeOf('function');
  });
});
