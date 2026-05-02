/**
 * Credential Formatting Utilities
 * 
 * Helper functions for formatting credential data in a human-readable document style
 */

/**
 * Convert a field key to a human-readable label
 * Examples:
 * - given_name → Given Name
 * - date_of_birth → Date Of Birth
 * - national_id → National ID
 */
export function formatFieldLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format a field value for display
 * - null → —
 * - empty string → —
 * - objects → JSON string
 * - other → string value
 */
export function formatFieldValue(value: any): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}

/**
 * Format a date string to readable format
 * Examples:
 * - 2026-04-26T12:00:00Z → Apr 26, 2026
 * - null → —
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) {
    return '—';
  }
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
}

/**
 * Format credential claims for display
 * Returns array of {label, value} pairs
 */
export function formatCredentialClaims(claims: Record<string, any> | undefined): Array<{ label: string; value: string }> {
  if (!claims || Object.keys(claims).length === 0) {
    return [];
  }

  return Object.entries(claims).map(([key, value]) => ({
    label: formatFieldLabel(key),
    value: formatFieldValue(value),
  }));
}

/**
 * Format organization info for display
 */
export function formatOrganizationInfo(org: any): Array<{ label: string; value: string }> {
  const info: Array<{ label: string; value: string }> = [];

  if (org?.name) {
    info.push({ label: 'Organization Name', value: org.name });
  }
  if (org?.type) {
    info.push({ label: 'Organization Type', value: org.type });
  }
  if (org?.id) {
    info.push({ label: 'Organization ID', value: org.id });
  }

  return info;
}

/**
 * Format credential data for display
 */
export function formatCredentialData(credential: any): Array<{ label: string; value: string }> {
  const data: Array<{ label: string; value: string }> = [];

  if (credential?.id) {
    data.push({ label: 'Credential ID', value: credential.id });
  }
  if (credential?.type || credential?.credential_type) {
    data.push({ label: 'Credential Type', value: credential.type || credential.credential_type });
  }
  if (credential?.format) {
    data.push({ label: 'Format', value: credential.format });
  }

  return data;
}
