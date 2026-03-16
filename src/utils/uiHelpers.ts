import { appTheme } from '../constants/design';

/**
 * Returns the accent strip color for a credential based on its status.
 * active  → success green
 * revoked | expired → danger red
 */
export function getStatusAccentColor(status: string): string {
  if (status === 'active') return appTheme.colors.success;
  return appTheme.colors.danger;
}

/**
 * Returns true when the Share button should be visible for a credential.
 * Only active credentials can be shared.
 */
export function isShareable(status: string): boolean {
  return status === 'active';
}

/**
 * Validates an email address.
 * Returns an error string if invalid, undefined if valid.
 */
export function validateEmail(email: string): string | undefined {
  if (!email || !email.trim()) return 'Email is required';
  const parts = email.split('@');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
    return 'Please enter a valid email address';
  }
  return undefined;
}

/**
 * Validates that a required field is not empty or whitespace-only.
 * Returns an error string if invalid, undefined if valid.
 */
export function validateRequiredField(value: string, fieldName: string): string | undefined {
  if (!value || !value.trim()) return `${fieldName} is required`;
  return undefined;
}

/**
 * Builds a properly encoded mailto: URL.
 */
export function buildMailtoUrl(recipientEmail: string, subject: string, body: string): string {
  const params = new URLSearchParams({
    subject,
    body,
  });
  return `mailto:${recipientEmail}?${params.toString()}`;
}

/**
 * Converts a snake_case or kebab-case string to Title Case.
 * Preserves known abbreviations (ID, DID, SSN, etc.).
 */
export function humanizeKey(key: string): string {
  const ABBREVIATIONS = new Set(['ID', 'DID', 'SSN', 'NID', 'QR', 'PIN', 'OTP', 'KYC', 'AML']);
  return key
    .replace(/[_-]/g, ' ')
    .split(' ')
    .map((word) => {
      const upper = word.toUpperCase();
      if (ABBREVIATIONS.has(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}
