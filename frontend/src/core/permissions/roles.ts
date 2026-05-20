/**
 * Role Definitions and Permissions
 */

export const ROLES = {
  ADMIN: 'admin',
  ISSUER: 'issuer',
  VERIFIER: 'verifier',
  HOLDER: 'holder',
} as const;

export const ROLE_ROUTES = {
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.ISSUER]: '/issuer/dashboard',
  [ROLES.VERIFIER]: '/verifier/dashboard',
  [ROLES.HOLDER]: '/holder/dashboard',
} as const;

/**
 * Get default route for a given role
 */
export function getDefaultRouteForRole(role: string): string {
  const normalizedRole = role.toLowerCase();
  return ROLE_ROUTES[normalizedRole as keyof typeof ROLE_ROUTES] || '/';
}
