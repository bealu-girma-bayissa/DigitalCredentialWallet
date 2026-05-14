const UUID_PATTERN = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

export function extractVerificationRequestId(value: string): string | null {
  try {
    const url = new URL(value);
    const fromQuery =
      url.searchParams.get('verificationRequestId') ||
      url.searchParams.get('requestId') ||
      url.searchParams.get('id');

    if (fromQuery && new RegExp(`^${UUID_PATTERN}$`).test(fromQuery)) {
      return fromQuery;
    }

    const patterns = [
      new RegExp(`/verify/p/(${UUID_PATTERN})/?`),
      new RegExp(`/verification/requests/(${UUID_PATTERN})/?`),
      new RegExp(`/verifications/requests/(${UUID_PATTERN})/?`),
    ];

    for (const pattern of patterns) {
      const pathMatch = url.pathname.match(pattern);
      if (pathMatch?.[1]) {
        return pathMatch[1];
      }
    }
  } catch {
    const rawMatch = value.match(new RegExp(`(${UUID_PATTERN})`));
    if (rawMatch?.[1]) {
      return rawMatch[1];
    }
  }

  return null;
}
