/**
 * Ed25519 Cryptographic Operations
 * 
 * Provides secure key generation, signing, and verification using Ed25519 curve.
 * This replaces the insecure SHA-256 key generation in the holder service.
 * 
 * Security features:
 * - Industry-standard Ed25519 elliptic curve
 * - 256-bit security level
 * - Fast signature generation and verification
 * - Resistant to side-channel attacks
 */

// CRITICAL: Import crypto polyfill FIRST before any crypto libraries
import 'react-native-get-random-values';

// NOW import crypto libraries after polyfill is loaded
import * as Crypto from 'expo-crypto';
import nacl from 'tweetnacl';
import { decodeBase64, encodeBase64 } from 'tweetnacl-util';

export interface Ed25519KeyPair {
  publicKey: string;  // Base64 encoded
  privateKey: string; // Base64 encoded (secret key)
}

/**
 * Generate Ed25519 keypair for digital signatures.
 * 
 * @returns Promise<Ed25519KeyPair> - Public and private keys in base64
 * 
 * @example
 * const keyPair = await generateEd25519KeyPair();
 * console.log('Public Key:', keyPair.publicKey);
 * // Store privateKey securely!
 */
export async function generateEd25519KeyPair(): Promise<Ed25519KeyPair> {
  // Generate keypair using TweetNaCl (NaCl = Networking and Cryptography Library)
  const keyPair = nacl.sign.keyPair();
  
  return {
    publicKey: encodeBase64(keyPair.publicKey),
    privateKey: encodeBase64(keyPair.secretKey),
  };
}

/**
 * Sign a message with Ed25519 private key.
 * 
 * @param message - Message to sign (UTF-8 string)
 * @param privateKeyBase64 - Private key in base64
 * @returns Promise<string> - Signature in base64
 * 
 * @example
 * const signature = await signMessage('Hello World', privateKey);
 * // Send signature to server for verification
 */
export async function signMessage(
  message: string,
  privateKeyBase64: string
): Promise<string> {
  if (!message || !privateKeyBase64) {
    throw new Error('Message and private key are required');
  }

  try {
    const messageBytes = new TextEncoder().encode(message);
    const privateKeyBytes = decodeBase64(privateKeyBase64);
    
    // Create detached signature (signature separate from message)
    const signature = nacl.sign.detached(messageBytes, privateKeyBytes);
    
    return encodeBase64(signature);
  } catch (error) {
    console.error('[Ed25519] Signing failed:', error);
    throw new Error('Failed to sign message');
  }
}

/**
 * Verify signature with Ed25519 public key.
 * 
 * @param message - Original message (UTF-8 string)
 * @param signatureBase64 - Signature in base64
 * @param publicKeyBase64 - Public key in base64
 * @returns Promise<boolean> - True if signature is valid
 * 
 * @example
 * const isValid = await verifySignature(message, signature, publicKey);
 * if (isValid) {
 *   console.log('Signature verified!');
 * }
 */
export async function verifySignature(
  message: string,
  signatureBase64: string,
  publicKeyBase64: string
): Promise<boolean> {
  if (!message || !signatureBase64 || !publicKeyBase64) {
    return false;
  }

  try {
    const messageBytes = new TextEncoder().encode(message);
    const signatureBytes = decodeBase64(signatureBase64);
    const publicKeyBytes = decodeBase64(publicKeyBase64);
    
    // Verify detached signature
    return nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKeyBytes
    );
  } catch (error) {
    console.error('[Ed25519] Verification failed:', error);
    return false;
  }
}

/**
 * Derive public key from private key.
 * Useful for recovering public key from stored private key.
 * 
 * @param privateKeyBase64 - Private key in base64
 * @returns string - Public key in base64
 */
export function derivePublicKey(privateKeyBase64: string): string {
  const privateKeyBytes = decodeBase64(privateKeyBase64);
  const keyPair = nacl.sign.keyPair.fromSecretKey(privateKeyBytes);
  return encodeBase64(keyPair.publicKey);
}

/**
 * Generate random bytes for nonces, salts, etc.
 * 
 * @param length - Number of bytes to generate
 * @returns Uint8Array - Random bytes
 */
export function generateRandomBytes(length: number): Uint8Array {
  return Crypto.getRandomBytes(length);
}

/**
 * Validate Ed25519 key format.
 * 
 * @param keyBase64 - Key to validate
 * @param type - 'public' or 'private'
 * @returns boolean - True if valid
 */
export function isValidKey(keyBase64: string, type: 'public' | 'private'): boolean {
  try {
    const keyBytes = decodeBase64(keyBase64);
    
    if (type === 'public') {
      return keyBytes.length === nacl.sign.publicKeyLength; // 32 bytes
    } else {
      return keyBytes.length === nacl.sign.secretKeyLength; // 64 bytes
    }
  } catch {
    return false;
  }
}
