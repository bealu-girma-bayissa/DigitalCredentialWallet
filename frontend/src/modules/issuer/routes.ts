/**
 * Issuer Module Routes
 * All routes for the issuer portal
 */

export const issuerRoutes = {
  dashboard: '/issuer/dashboard',
  issue: '/issuer/issue',
  credentials: '/issuer/credentials',
  credentialTypes: '/issuer/credential-types',
  templates: '/issuer/templates',
  requests: '/issuer/requests',
  activity: '/issuer/activity',
  reports: '/issuer/reports',
  notifications: '/issuer/notifications',
  settings: '/issuer/settings',
  support: '/issuer/support',
} as const;
