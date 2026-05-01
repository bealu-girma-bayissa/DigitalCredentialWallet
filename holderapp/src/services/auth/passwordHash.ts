/**
 * Secure Password Hashing Utility
 * 
 * Uses bcrypt for password hashing with salt and iterations.
 * This replaces the insecure SHA-256 hashing.
 * 
 * Security features:
 * - Automatic salt generation
 * - Configurable work factor (cost)
 * - Resistant to rainbow table attacks
 * - Slow by design to prevent brute force
 */
import bcrypt from 'bcryptjs';

// Cost factor: 10 = 2^10 iterations (good balance of security and performance)
// Increase to 12 for higher security (but slower on mobile devices)
const SALT_ROUNDS = 10;

/**
 * Hash a password using bcrypt with automatic salt generation.
 * 
 * @param password - Plain text password to hash
 * @returns Promise<string> - Bcrypt hash (includes salt)
 * 
 * @example
 * const hash = await hashPassword('mySecurePassword123');
 * // Returns: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || password.length === 0) {
    throw new Error('Password cannot be empty');
  }

  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    return hash;
  } catch (error) {
    console.error('[PasswordHash] Hashing failed:', error);
    throw new Error('Failed to process password securely');
  }
}

/**
 * Verify a password against a bcrypt hash.
 * 
 * @param password - Plain text password to verify
 * @param hash - Bcrypt hash to compare against
 * @returns Promise<boolean> - True if password matches
 * 
 * @example
 * const isValid = await verifyPassword('myPassword', storedHash);
 * if (isValid) {
 *   // Password is correct
 * }
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || !hash) {
    return false;
  }

  try {
    const isMatch = await bcrypt.compare(password, hash);
    return isMatch;
  } catch (error) {
    console.error('[PasswordHash] Verification failed:', error);
    return false;
  }
}

/**
 * Check if a hash needs to be rehashed (e.g., if salt rounds increased).
 * 
 * @param hash - Bcrypt hash to check
 * @returns boolean - True if hash should be regenerated
 */
export function needsRehash(hash: string): boolean {
  try {
    const rounds = bcrypt.getRounds(hash);
    return rounds < SALT_ROUNDS;
  } catch {
    return true; // If we can't parse it, it needs rehashing
  }
}
