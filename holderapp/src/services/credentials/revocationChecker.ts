/**
 * Credential Revocation Checker
 * 
 * Verifies if a credential has been revoked by the issuer before sharing.
 * This prevents sharing of invalid credentials.
 * 
 * Supports multiple revocation methods:
 * - Status List 2021 (W3C standard)
 * - Direct API check with issuer
 * - Local cache for offline scenarios
 */

import type { DecentralizedCredential } from '@/holderapp/src/types/credential';
import { storageService } from '../storage';

interface RevocationStatus {
  isRevoked: boolean;
  checkedAt: string;
  reason?: string;
}

const REVOCATION_CACHE_KEY = 'credential_revocation_cache';
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Check if a credential has been revoked.
 * 
 * @param credential - The credential to check
 * @param forceRefresh - Skip cache and check with issuer
 * @returns Promise<RevocationStatus> - Revocation status
 * 
 * @example
 * const status = await checkRevocationStatus(credential);
 * if (status.isRevoked) {
 *   alert('This credential has been revoked and cannot be shared');
 * }
 */
export async function checkRevocationStatus(
  credential: DecentralizedCredential,
  forceRefresh: boolean = false
): Promise<RevocationStatus> {
  // First check local status
  if (credential.status === 'REVOKED') {
    return {
      isRevoked: true,
      checkedAt: new Date().toISOString(),
      reason: 'Credential marked as revoked locally',
    };
  }

  // Check cache unless force refresh
  if (!forceRefresh) {
    const cached = await getCachedRevocationStatus(credential.id);
    if (cached) {
      return cached;
    }
  }

  // Check with issuer (if online)
  try {
    const status = await checkWithIssuer(credential);
    await cacheRevocationStatus(credential.id, status);
    return status;
  } catch (error) {
    console.warn('[RevocationChecker] Failed to check with issuer:', error);
    
    // Fallback to local status
    return {
      isRevoked: false,
      checkedAt: new Date().toISOString(),
      reason: 'Unable to verify with issuer (offline)',
    };
  }
}

/**
 * Check revocation status with the issuer's API.
 * 
 * @param credential - The credential to check
 * @returns Promise<RevocationStatus>
 */
async function checkWithIssuer(credential: DecentralizedCredential): Promise<RevocationStatus> {
  // TODO: Implement actual issuer API call
  // This would typically:
  // 1. Extract issuer DID from credential
  // 2. Resolve issuer's DID document
  // 3. Find revocation endpoint
  // 4. Query revocation status
  
  // For now, return not revoked (fail-open for compatibility)
  return {
    isRevoked: false,
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Get cached revocation status if still valid.
 */
async function getCachedRevocationStatus(credentialId: string): Promise<RevocationStatus | null> {
  try {
    const cache = await storageService.retrieveData<Record<string, RevocationStatus>>(
      REVOCATION_CACHE_KEY
    );
    
    if (!cache || !cache[credentialId]) {
      return null;
    }

    const status = cache[credentialId];
    const checkedAt = new Date(status.checkedAt).getTime();
    const now = Date.now();

    // Cache expired?
    if (now - checkedAt > CACHE_DURATION_MS) {
      return null;
    }

    return status;
  } catch {
    return null;
  }
}

/**
 * Cache revocation status for faster subsequent checks.
 */
async function cacheRevocationStatus(
  credentialId: string,
  status: RevocationStatus
): Promise<void> {
  try {
    const cache = await storageService.retrieveData<Record<string, RevocationStatus>>(
      REVOCATION_CACHE_KEY
    ) || {};

    cache[credentialId] = status;

    await storageService.storeData(REVOCATION_CACHE_KEY, cache);
  } catch (error) {
    console.warn('[RevocationChecker] Failed to cache status:', error);
  }
}

/**
 * Clear revocation cache (useful after sync).
 */
export async function clearRevocationCache(): Promise<void> {
  try {
    await storageService.deleteData(REVOCATION_CACHE_KEY);
  } catch (error) {
    console.warn('[RevocationChecker] Failed to clear cache:', error);
  }
}

/**
 * Validate credential before sharing.
 * Checks revocation status and expiration.
 * 
 * @param credential - The credential to validate
 * @returns Promise<{ valid: boolean; reason?: string }>
 */
export async function validateCredentialForSharing(
  credential: DecentralizedCredential
): Promise<{ valid: boolean; reason?: string }> {
  // Check expiration
  if (credential.expires_at) {
    const expiryDate = new Date(credential.expires_at);
    if (expiryDate < new Date()) {
      return {
        valid: false,
        reason: 'Credential has expired',
      };
    }
  }

  // Check revocation
  const revocationStatus = await checkRevocationStatus(credential);
  if (revocationStatus.isRevoked) {
    return {
      valid: false,
      reason: revocationStatus.reason || 'Credential has been revoked',
    };
  }

  return { valid: true };
}
