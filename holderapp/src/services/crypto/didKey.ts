/**
 * DID:Key Generation and Resolution
 * 
 * Implements the did:key method for decentralized identifiers.
 * Generates DIDs from Ed25519 public keys following the W3C DID specification.
 * 
 * Format: did:key:z{multibase-multicodec-pubkey}
 * - Multicodec prefix for Ed25519: 0xed01
 * - Multibase encoding: base58btc (z prefix)
 * 
 * References:
 * - https://w3c-ccg.github.io/did-method-key/
 * - https://github.com/multiformats/multicodec
 */
import bs58 from 'bs58';
import { decodeBase64, encodeBase64 } from 'tweetnacl-util';

// Multicodec prefix for Ed25519 public key
const ED25519_MULTICODEC_PREFIX = new Uint8Array([0xed, 0x01]);

/**
 * Generate did:key from Ed25519 public key.
 * 
 * @param publicKeyBase64 - Ed25519 public key in base64
 * @returns string - DID in format did:key:z...
 * 
 * @example
 * const did = generateDidKey(publicKey);
 * // Returns: did:key:z6MkpTHR8VNsBxYAAWHut2Geadd9jSwuBV8xRoAnwWsdvktH
 */
export function generateDidKey(publicKeyBase64: string): string {
  if (!publicKeyBase64) {
    throw new Error('Public key is required');
  }

  try {
    const publicKeyBytes = decodeBase64(publicKeyBase64);
    
    // Validate key length (Ed25519 public keys are 32 bytes)
    if (publicKeyBytes.length !== 32) {
      throw new Error('Invalid Ed25519 public key length');
    }
    
    // Prepend multicodec prefix
    const multicodecBytes = new Uint8Array([
      ...ED25519_MULTICODEC_PREFIX,
      ...publicKeyBytes
    ]);
    
    // Encode to base58btc
    const base58 = bs58.encode(multicodecBytes);
    
    return `did:key:z${base58}`;
  } catch (error) {
    console.error('[DIDKey] Generation failed:', error);
    throw new Error('Failed to generate DID from public key');
  }
}

/**
 * Extract public key from did:key.
 * 
 * @param did - DID in format did:key:z...
 * @returns string | null - Public key in base64, or null if invalid
 * 
 * @example
 * const publicKey = extractPublicKeyFromDid(did);
 * if (publicKey) {
 *   console.log('Extracted public key:', publicKey);
 * }
 */
export function extractPublicKeyFromDid(did: string): string | null {
  if (!did || !did.startsWith('did:key:z')) {
    return null;
  }
  
  try {
    // Remove "did:key:z" prefix
    const base58Part = did.substring(9);
    
    // Decode from base58btc
    const multicodecBytes = bs58.decode(base58Part);
    
    // Verify multicodec prefix
    if (multicodecBytes[0] !== ED25519_MULTICODEC_PREFIX[0] ||
        multicodecBytes[1] !== ED25519_MULTICODEC_PREFIX[1]) {
      console.warn('[DIDKey] Invalid multicodec prefix');
      return null;
    }
    
    // Extract public key (skip first 2 bytes)
    const publicKeyBytes = multicodecBytes.slice(2);
    
    // Validate key length
    if (publicKeyBytes.length !== 32) {
      console.warn('[DIDKey] Invalid public key length');
      return null;
    }
    
    return encodeBase64(publicKeyBytes);
  } catch (error) {
    console.error('[DIDKey] Extraction failed:', error);
    return null;
  }
}

/**
 * Validate DID format.
 * 
 * @param did - DID to validate
 * @returns boolean - True if valid did:key format
 */
export function isValidDidKey(did: string): boolean {
  if (!did || typeof did !== 'string') {
    return false;
  }
  
  // Check format
  if (!did.startsWith('did:key:z')) {
    return false;
  }
  
  // Try to extract public key
  const publicKey = extractPublicKeyFromDid(did);
  return publicKey !== null;
}

/**
 * Generate DID Document from did:key.
 * 
 * Creates a minimal DID document following W3C DID Core specification.
 * 
 * @param did - DID in format did:key:z...
 * @returns object - DID Document
 * 
 * @example
 * const didDocument = generateDidDocument(did);
 * console.log(JSON.stringify(didDocument, null, 2));
 */
export function generateDidDocument(did: string): object | null {
  const publicKey = extractPublicKeyFromDid(did);
  if (!publicKey) {
    return null;
  }
  
  const verificationMethodId = `${did}#${did.substring(8)}`; // did#key
  
  return {
    '@context': [
      'https://www.w3.org/ns/did/v1',
      'https://w3id.org/security/suites/ed25519-2020/v1'
    ],
    id: did,
    verificationMethod: [
      {
        id: verificationMethodId,
        type: 'Ed25519VerificationKey2020',
        controller: did,
        publicKeyMultibase: did.substring(8) // Remove "did:key:"
      }
    ],
    authentication: [verificationMethodId],
    assertionMethod: [verificationMethodId],
    capabilityDelegation: [verificationMethodId],
    capabilityInvocation: [verificationMethodId]
  };
}

/**
 * Resolve did:key to DID Document.
 * 
 * This is a local resolution (no network call needed for did:key).
 * 
 * @param did - DID to resolve
 * @returns Promise<object | null> - DID Document or null if invalid
 */
export async function resolveDid(did: string): Promise<object | null> {
  if (!isValidDidKey(did)) {
    return null;
  }
  
  return generateDidDocument(did);
}

/**
 * Compare two DIDs for equality.
 * 
 * @param did1 - First DID
 * @param did2 - Second DID
 * @returns boolean - True if DIDs are equal
 */
export function compareDids(did1: string, did2: string): boolean {
  if (!did1 || !did2) {
    return false;
  }
  
  return did1.toLowerCase() === did2.toLowerCase();
}

/**
 * Shorten DID for display purposes.
 * 
 * @param did - DID to shorten
 * @param prefixLength - Number of characters to show at start (default: 15)
 * @param suffixLength - Number of characters to show at end (default: 8)
 * @returns string - Shortened DID with ellipsis
 * 
 * @example
 * const short = shortenDid('did:key:z6MkpTHR8VNsBxYAAWHut2Geadd9jSwuBV8xRoAnwWsdvktH');
 * // Returns: "did:key:z6MkpT...sdvktH"
 */
export function shortenDid(
  did: string,
  prefixLength: number = 15,
  suffixLength: number = 8
): string {
  if (!did || did.length <= prefixLength + suffixLength) {
    return did;
  }
  
  const prefix = did.substring(0, prefixLength);
  const suffix = did.substring(did.length - suffixLength);
  
  return `${prefix}...${suffix}`;
}
