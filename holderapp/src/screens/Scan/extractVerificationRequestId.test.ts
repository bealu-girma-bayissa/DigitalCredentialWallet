import { describe, expect, it } from 'vitest';

import { extractVerificationRequestId } from './extractVerificationRequestId';

const REQUEST_ID = '123e4567-e89b-12d3-a456-426614174000';

describe('extractVerificationRequestId', () => {
  it('supports new verify/p QR links', () => {
    expect(extractVerificationRequestId(`https://example.com/verify/p/${REQUEST_ID}`)).toBe(REQUEST_ID);
  });

  it('supports legacy verification request links', () => {
    expect(
      extractVerificationRequestId(`https://example.com/verifications/requests/${REQUEST_ID}/`)
    ).toBe(REQUEST_ID);
  });

  it('supports query parameter ids', () => {
    expect(extractVerificationRequestId(`https://example.com/share?id=${REQUEST_ID}`)).toBe(REQUEST_ID);
  });
});
