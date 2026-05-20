import { ScanRequestPayload, ScanInputSource, VerificationError } from './verify.types';

/**
 * Validates if a string is a valid UUID
 */
export function isValidUUID(str: string): boolean {
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidPattern.test(str);
}

/**
 * Extracts holder-shared presentation ID from plain IDs or links
 */
export function extractPresentationId(input: string): string {
  const extract = (value: string, depth = 0): string => {
    const cleaned = value.trim().replace(/^['"]|['"]$/g, '');
    if (!cleaned || depth > 3) return cleaned;

    // Direct ID: preserve exactly as shared
    if (!cleaned.includes('://') && !cleaned.includes('/') && !cleaned.includes('?')) {
      return cleaned;
    }

    try {
      const parsed = new URL(cleaned);

      const directId =
        parsed.searchParams.get('presentation_id') ||
        parsed.searchParams.get('presentationId') ||
        parsed.searchParams.get('id');
      if (directId) return directId;

      const nestedLink =
        parsed.searchParams.get('request_uri') ||
        parsed.searchParams.get('presentation_uri') ||
        parsed.searchParams.get('url') ||
        parsed.searchParams.get('link') ||
        parsed.searchParams.get('target') ||
        parsed.searchParams.get('redirect_uri');
      if (nestedLink) {
        return extract(decodeURIComponent(nestedLink), depth + 1);
      }

      const segments = parsed.pathname.split('/').filter(Boolean);
      const verifyIndex = segments.findIndex((segment) => segment === 'verify');
      if (verifyIndex >= 0 && segments[verifyIndex + 1]) {
        return segments[verifyIndex + 1];
      }

      const presentationsIndex = segments.findIndex((segment) => segment === 'presentations');
      if (presentationsIndex >= 0 && segments[presentationsIndex + 1]) {
        return segments[presentationsIndex + 1];
      }

      if (segments.length > 0) {
        return segments[segments.length - 1];
      }
    } catch {
      // Not a valid URL; treat as plain ID
    }

    return cleaned;
  };

  return extract(input);
}

/**
 * Builds scan payload from raw input
 */
export function buildScanPayload(
  rawInput: string,
  source: ScanInputSource = 'manual'
): ScanRequestPayload {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Invalid scan input');
  }

  console.log('Building scan payload:', { rawInput: trimmed, source });

  // Try to parse the input as JSON incase the QR code contains an object
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object') {
      const id = parsed.presentation_id || parsed.id || parsed.presentationId;
      if (id && isValidUUID(id)) {
        console.log('Found UUID in JSON:', id);
        return { presentation_id: id };
      }
      const link = parsed.presentation_link || parsed.link || parsed.url;
      if (link) {
        console.log('Found link in JSON:', link);
        return { presentation_link: link };
      }
      // If we got here, it's a JSON object but we didn't find specific fields.
      // We can send the whole thing as stringified qr_content or return as is.
    }
  } catch {
    // Not valid JSON, continue with standard checks
  }

  if (source === 'qr') {
    // Even if it's a QR scan, check if it's a plain UUID or URL to map it correctly
    if (isValidUUID(trimmed)) {
      console.log('QR contains valid UUID:', trimmed);
      return { presentation_id: trimmed };
    }
    
    const extractedId = extractPresentationId(trimmed);
    if (isValidUUID(extractedId)) {
      console.log('Extracted UUID from QR:', extractedId);
      return { presentation_id: extractedId };
    }
    
    if (
      trimmed.includes('://') ||
      trimmed.includes('/verify') ||
      trimmed.startsWith('www.')
    ) {
      console.log('QR contains link:', trimmed);
      return { presentation_link: trimmed };
    }
    
    console.log('QR contains raw content:', trimmed);
    return { qr_content: trimmed };
  }

  if (isValidUUID(trimmed)) {
    console.log('Manual input is valid UUID:', trimmed);
    return { presentation_id: trimmed };
  }

  if (
    trimmed.includes('://') ||
    trimmed.includes('/verify') ||
    trimmed.includes('?') ||
    trimmed.startsWith('www.')
  ) {
    console.log('Manual input is link:', trimmed);
    return { presentation_link: trimmed };
  }

  const extractedId = extractPresentationId(trimmed);
  if (isValidUUID(extractedId)) {
    console.log('Extracted UUID from manual input:', extractedId);
    return { presentation_id: extractedId };
  }

  console.log('Treating as presentation link:', trimmed);
  return { presentation_link: trimmed };
}

/**
 * Maps HTTP error codes to user-friendly error types
 */
export function mapVerificationError(error: any): VerificationError {
  const status = error?.status || error?.response?.status || 500;
  
  // Extract error message intelligently from typical DRF/Axios response shapes
  let message = error.message || 'An unexpected error occurred';
  if (error.response?.data) {
    const data = error.response.data;
    if (typeof data === 'string') {
      message = data;
    } else if (data.error) {
      message = data.error;
    } else if (data.detail) {
      message = data.detail;
    } else if (data.non_field_errors) {
      message = Array.isArray(data.non_field_errors) ? data.non_field_errors.join(', ') : data.non_field_errors;
    } else if (Object.keys(data).length > 0) {
      message = Object.entries(data)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
        .join(' | ');
    }
  }

  const lowerMsg = message.toLowerCase();

  switch (status) {
    case 400:
      if (lowerMsg.includes('expired')) {
        return {
          code: 400,
          message:
            'The presentation link has expired. Please ask the holder to generate a new QR code.',
          type: 'expired',
        };
      }
      if (lowerMsg.includes('provide presentation_id')) {
        return {
          code: 400,
          message: 'Invalid scan input. Provide a presentation ID, link, QR content, or QR image.',
          type: 'invalid',
        };
      }
      if (lowerMsg.includes('could not extract')) {
        return {
          code: 400,
          message: 'Could not extract a valid presentation ID from the provided scan data.',
          type: 'invalid',
        };
      }
      return {
        code: 400,
        message: message || 'Invalid input or verification error',
        type: 'invalid',
      };
    case 401:
      return {
        code: 401,
        message: 'Authentication required. Please log in again.',
        type: 'unauthorized',
      };
    case 403:
      if (lowerMsg.includes('organization')) {
        return {
          code: 403,
          message: 'You must belong to an active organization to verify credentials.',
          type: 'unauthorized',
        };
      }
      return {
        code: 403,
        message: message || "You don't have permission to perform this verification.",
        type: 'unauthorized',
      };
    case 404:
      return {
        code: 404,
        message: message.includes('found') ? message : 'Invalid or unknown presentation.',
        type: 'not_found',
      };
    case 500:
    default:
      return {
        code: status,
        message: message && !lowerMsg.includes('code 5') ? message : 'An unexpected server error occurred. Please try again later.',
        type: 'server_error',
      };
  }
}

/**
 * Formats verification status for display
 */
export function formatVerificationStatus(status: string): {
  label: string;
  variant: 'valid' | 'revoked' | 'expired';
} {
  switch (status.toLowerCase()) {
    case 'success':
      return { label: 'Verified', variant: 'valid' };
    case 'failure':
      return { label: 'Failed', variant: 'revoked' };
    case 'processing':
      return { label: 'Processing', variant: 'expired' };
    default:
      return { label: status, variant: 'expired' };
  }
}
