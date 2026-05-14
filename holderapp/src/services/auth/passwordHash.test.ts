import { describe, expect, it } from 'vitest';

import { hashPassword, needsRehash, verifyPassword } from './passwordHash';

describe('passwordHash', () => {
  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('StrongPass123!');

    await expect(verifyPassword('StrongPass123!', hash)).resolves.toBe(true);
    await expect(verifyPassword('WrongPass123!', hash)).resolves.toBe(false);
    expect(needsRehash(hash)).toBe(false);
  });
});
