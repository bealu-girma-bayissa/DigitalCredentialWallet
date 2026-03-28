/**
 * Secure storage keys for the auth service.
 * All offline wallet data lives under these keys.
 */
export const AUTH_KEYS = {
  // JWT tokens
  TOKEN: 'auth_access_token',
  REFRESH_TOKEN: 'auth_refresh_token',
  // Serialised User object (includes identity)
  USER: 'auth_user',
  // Raw FIN number (needed for re-login flows)
  FIN: 'auth_fin',
} as const;
