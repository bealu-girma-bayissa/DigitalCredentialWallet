/**
 * Role-Based Redirection Utility
 */
export function getRedirectPath(role?: string): string {
  if (!role) return "/";
  
  const normalizedRole = role.toLowerCase();
  
  switch (normalizedRole) {
    case 'admin':
      return "/admin/dashboard";
    case 'issuer':
      return "/issuer/dashboard";
    case 'verifier':
      return "/verifier/dashboard";
    case 'holder':
      return "/holder/dashboard";
    default:
      return "/";
  }
}
