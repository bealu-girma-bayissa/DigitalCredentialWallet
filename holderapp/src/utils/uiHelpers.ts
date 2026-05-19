import { appTheme } from '../constants/design';
import type { Credential, CredentialClaimAttribute } from '../services/api/types';
import type { DecentralizedCredential } from '../types/credential';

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
  const normalized = status?.toLowerCase();
  return normalized === 'active';
}

type ClaimRecord = Record<string, unknown>;

export interface ClaimSection {
  key: 'holder_info' | 'issuer_info' | 'credential_data' | 'other';
  title: string;
  claims: ClaimRecord;
}

interface StructuredClaims {
  holder_info?: ClaimRecord;
  issuer_info?: ClaimRecord;
  credential_data?: ClaimRecord;
}

function isClaimRecord(value: unknown): value is ClaimRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStructuredClaims(value: unknown): value is StructuredClaims {
  if (!isClaimRecord(value)) return false;
  return 'holder_info' in value || 'issuer_info' in value || 'credential_data' in value;
}

function getRawClaims(
  credential: Pick<Credential, 'claims' | 'claim_attributes' | 'credential_data'> | DecentralizedCredential
): ClaimRecord {
  if ('claims' in credential && isClaimRecord(credential.claims)) {
    return credential.claims;
  }

  if ('fields' in credential && Array.isArray(credential.fields)) {
    return credential.fields.reduce<ClaimRecord>((acc, field) => {
      acc[field.label] = field.value;
      return acc;
    }, {});
  }

  const legacyCred = credential as Credential;
  if (isClaimRecord(legacyCred.claims)) return legacyCred.claims;
  if (isClaimRecord(legacyCred.credential_data)) return legacyCred.credential_data;

  return {};
}

export function getStructuredCredentialClaims(
  credential: Pick<Credential, 'claims' | 'claim_attributes' | 'credential_data'> | DecentralizedCredential
): StructuredClaims {
  const rawClaims = getRawClaims(credential);
  if (!isStructuredClaims(rawClaims)) return {};

  return {
    holder_info: isClaimRecord(rawClaims.holder_info) ? rawClaims.holder_info : undefined,
    issuer_info: isClaimRecord(rawClaims.issuer_info) ? rawClaims.issuer_info : undefined,
    credential_data: isClaimRecord(rawClaims.credential_data) ? rawClaims.credential_data : undefined,
  };
}

/**
 * Returns a key/value claims object for quick lookup and disclosure selection.
 * Priority: claims -> claim_attributes -> legacy credential_data.
 */
export function getCredentialClaims(
  credential: Pick<Credential, 'claims' | 'claim_attributes' | 'credential_data'> | DecentralizedCredential
): ClaimRecord {
  const rawClaims = getRawClaims(credential);
  if (isStructuredClaims(rawClaims)) {
    const sections = getStructuredCredentialClaims(credential);
    return {
      ...(sections.holder_info || {}),
      ...(sections.issuer_info || {}),
      ...(sections.credential_data || {}),
    };
  }

  // Handle legacy Credential fallback from claim_attributes when claims are absent
  const legacyCred = credential as Credential;

  if (Array.isArray(legacyCred.claim_attributes) && legacyCred.claim_attributes.length > 0) {
    return legacyCred.claim_attributes.reduce<ClaimRecord>((acc, attribute) => {
      if (attribute && typeof attribute.name === 'string' && attribute.name.trim()) {
        acc[attribute.name] = attribute.value;
      }
      return acc;
    }, {});
  }

  return rawClaims;
}

/**
 * Returns claims that should be visible to the verifier during sharing.
 * Includes ALL claims except internal/technical fields.
 */
export function getCredentialDisclosureClaims(
  credential: Pick<Credential, 'claims' | 'claim_attributes' | 'credential_data'> | DecentralizedCredential
): ClaimRecord {
  const structured = getStructuredCredentialClaims(credential);
  
  // If structured, combine all three sections for disclosure
  if (structured.holder_info || structured.issuer_info || structured.credential_data) {
    const all = {
      ...(structured.holder_info || {}),
      ...(structured.issuer_info || {}),
      ...(structured.credential_data || {}),
    };
    return all;
  }

  const baseClaims = getCredentialClaims(credential);
  
  // Only exclude truly internal fields
  const excludeKeys = [
    'template_name', 'template_type', 'body_text',
    'credential_title', 'render_metadata', 'display_order'
  ];

  return Object.entries(baseClaims).reduce<ClaimRecord>((acc, [key, value]) => {
    if (!excludeKeys.includes(key.toLowerCase())) {
      acc[key] = value;
    }
    return acc;
  }, {});
}

export function getCredentialClaimSections(
  credential: Pick<Credential, 'claims' | 'claim_attributes' | 'credential_data'> | DecentralizedCredential
): ClaimSection[] {
  const structured = getStructuredCredentialClaims(credential);
  const sections: ClaimSection[] = [];

  if (structured.holder_info && Object.keys(structured.holder_info).length > 0) {
    sections.push({ key: 'holder_info', title: 'Holder Info', claims: structured.holder_info });
  }
  if (structured.issuer_info && Object.keys(structured.issuer_info).length > 0) {
    sections.push({ key: 'issuer_info', title: 'Issuer Info', claims: structured.issuer_info });
  }
  if (structured.credential_data && Object.keys(structured.credential_data).length > 0) {
    sections.push({ key: 'credential_data', title: 'Credential Data', claims: structured.credential_data });
  }

  if (sections.length > 0) return sections;

  const allClaims = getCredentialClaims(credential);
  if (Object.keys(allClaims).length > 0) {
    sections.push({ key: 'other', title: 'Claims', claims: allClaims });
  }

  return sections;
}

/**
 * Returns claim rows for table rendering.
 * Priority: claim_attributes -> claims -> legacy credential_data.
 */
export function getCredentialClaimAttributes(
  credential: Pick<Credential, 'claims' | 'claim_attributes' | 'credential_data'> | DecentralizedCredential
): CredentialClaimAttribute[] {
  // Handle DecentralizedCredential
  if ('fields' in credential && Array.isArray(credential.fields)) {
    return credential.fields.map(field => ({
      name: field.label,
      value: field.value
    }));
  }

  // Handle legacy Credential
  const legacyCred = credential as Credential;

  if (Array.isArray(legacyCred.claim_attributes) && legacyCred.claim_attributes.length > 0) {
    return legacyCred.claim_attributes.filter(
      (attribute): attribute is CredentialClaimAttribute =>
        typeof attribute?.name === 'string' && attribute.name.trim().length > 0
    );
  }

  return Object.entries(getCredentialClaims(credential)).map(([name, value]) => ({
    name,
    value,
  }));
}

/**
 * Formats a claim value for UI display.
 */
export function formatClaimValue(value: unknown): string {
  if (value === null || value === undefined) {
    return 'N/A';
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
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