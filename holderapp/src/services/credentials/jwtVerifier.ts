/**
 * JWT Signature Verification Service
 * 
 * Implements cryptographic verification of Verifiable Credentials using did-jwt.
 * This ensures credentials are authentic and haven't been tampered with.
 * 
 * Security features:
 * - Verifies issuer's digital signature
 * - Validates JWT structure and claims
 * - Checks expiration dates
 * - Resolves DID documents for public keys
 */
import { decodeJWT, JWTDecoded, JWTVerified, verifyJWT } from 'did-jwt';
import { getPlatformDidResolver } from '../crypto/platformDidResolver';

/**
 * Verify a JWT credential's signature and claims.
 * 
 * @param jwt - The JWT string to verify
 * @param expectedIssuer - Optional expected issuer DID for additional validation
 * @returns Promise<JWTVerified> - Verified JWT payload and metadata
 * @throws Error if verification fails
 * 
 * @example
 * try {
 *   const verified = await verifyCredentialJWT(credentialJWT);
 *   console.log('Credential is valid:', verified.payload);
 * } catch (error) {
 *   console.error('Invalid credential:', error.message);
 * }
 */
export async function verifyCredentialJWT(
  jwt: string,
  expectedIssuer?: string
): Promise<JWTVerified> {
  if (!jwt || typeof jwt !== 'string') {
    throw new Error('Invalid JWT: must be a non-empty string');
  }

  // Basic structure validation
  const parts = jwt.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid JWT structure: must have 3 parts (header.payload.signature)');
  }

  try {
    // Verify the JWT signature using did-jwt
    // This will:
    // 1. Decode the JWT
    // 2. Resolve the issuer's DID document
    // 3. Verify the signature using the issuer's public key
    const verified = await verifyJWT(jwt, {
      resolver: getPlatformDidResolver(),
    });

    // Additional validation: check issuer if provided
    if (expectedIssuer && verified.payload.iss !== expectedIssuer) {
      throw new Error(
        `Issuer mismatch: expected ${expectedIssuer}, got ${verified.payload.iss}`
      );
    }

    // Check expiration
    if (verified.payload.exp) {
      const now = Math.floor(Date.now() / 1000);
      if (verified.payload.exp < now) {
        throw new Error('Credential has expired');
      }
    }

    // Check not-before time
    if (verified.payload.nbf) {
      const now = Math.floor(Date.now() / 1000);
      if (verified.payload.nbf > now) {
        throw new Error('Credential is not yet valid');
      }
    }

    return verified;
  } catch (error) {
    if (error instanceof Error) {
      // Re-throw with more context
      throw new Error(`JWT verification failed: ${error.message}`);
    }
    throw new Error('JWT verification failed: Unknown error');
  }
}

/**
 * Decode a JWT without verifying the signature.
 * Use this only for displaying information, never for security decisions.
 * 
 * @param jwt - The JWT string to decode
 * @returns JWTDecoded - Decoded JWT header and payload
 * 
 * @example
 * const decoded = decodeCredentialJWT(jwt);
 * console.log('Issuer:', decoded.payload.iss);
 * console.log('Subject:', decoded.payload.sub);
 */
export function decodeCredentialJWT(jwt: string): JWTDecoded {
  if (!jwt || typeof jwt !== 'string') {
    throw new Error('Invalid JWT: must be a non-empty string');
  }

  try {
    return decodeJWT(jwt);
  } catch (error) {
    throw new Error('Failed to decode JWT: Invalid format');
  }
}

/**
 * Validate JWT structure without cryptographic verification.
 * This is a fast check before attempting full verification.
 * 
 * @param jwt - The JWT string to validate
 * @returns boolean - True if structure is valid
 */
export function isValidJWTStructure(jwt: string): boolean {
  if (!jwt || typeof jwt !== 'string') {
    return false;
  }

  const parts = jwt.split('.');
  if (parts.length !== 3) {
    return false;
  }

  // Check that each part is valid base64url
  try {
    for (const part of parts) {
      if (part.length === 0) return false;
      // Base64url uses A-Z, a-z, 0-9, -, _
      if (!/^[A-Za-z0-9_-]+$/.test(part)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Extract issuer DID from JWT without verification.
 * 
 * @param jwt - The JWT string
 * @returns string | null - Issuer DID or null if not found
 */
export function getIssuerFromJWT(jwt: string): string | null {
  try {
    const decoded = decodeCredentialJWT(jwt);
    return decoded.payload.iss || null;
  } catch {
    return null;
  }
}

/**
 * Extract subject DID from JWT without verification.
 * 
 * @param jwt - The JWT string
 * @returns string | null - Subject DID or null if not found
 */
export function getSubjectFromJWT(jwt: string): string | null {
  try {
    const decoded = decodeCredentialJWT(jwt);
    return decoded.payload.sub || null;
  } catch {
    return null;
  }
}
