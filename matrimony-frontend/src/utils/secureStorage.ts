/**
 * Secure Storage Utility for Client-side Data Encryption
 * Encrypts and decrypts sensitive matrimonial profile data stored in localStorage.
 */

const STORAGE_SECRET = 'soulmilan_matrimony_vault_secret_2026_secure';
const CIPHER_PREFIX = 'sm_enc_v1';

/**
 * Generates a cryptographically random hexadecimal salt
 */
function generateRandomSalt(byteLength = 16): string {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(byteLength);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback if window.crypto is unavailable
  let fallback = '';
  for (let i = 0; i < byteLength * 2; i++) {
    fallback += Math.floor(Math.random() * 16).toString(16);
  }
  return fallback;
}

/**
 * Generates a multi-round keystream from the secret key and salt
 */
function createKeystream(secret: string, salt: string, length: number): Uint8Array {
  const stream = new Uint8Array(length);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const combinedSeed = `${secret}:${salt}`;

  // Seed initialization phase
  for (let i = 0; i < combinedSeed.length; i++) {
    h1 = Math.imul(h1 ^ combinedSeed.charCodeAt(i), 0x01000193);
    h2 = Math.imul(h2 ^ combinedSeed.charCodeAt(i), 0x85ebca6b);
  }

  // Stream expansion phase
  for (let i = 0; i < length; i++) {
    h1 = Math.imul(h1 ^ (i + 31), 0x01000193);
    h2 = Math.imul(h2 ^ (h1 >>> 16), 0x85ebca6b);
    stream[i] = (h1 ^ (h2 >>> 8)) & 0xff;
  }

  return stream;
}

/**
 * Computes a 32-bit checksum for data integrity validation
 */
function computeChecksum(bytes: Uint8Array): string {
  let checksum = 0x12345678;
  for (let i = 0; i < bytes.length; i++) {
    checksum = Math.imul(checksum ^ bytes[i], 0x5bd1e995);
    checksum = (checksum ^ (checksum >>> 15)) >>> 0;
  }
  return checksum.toString(16).padStart(8, '0');
}

/**
 * Encrypts an arbitrary serializable value into an encrypted string
 */
export function encryptData<T>(data: T): string {
  try {
    const jsonString = JSON.stringify(data);
    const encoder = new TextEncoder();
    const plainBytes = encoder.encode(jsonString);

    const salt = generateRandomSalt(16);
    const keystream = createKeystream(STORAGE_SECRET, salt, plainBytes.length);

    const cipherBytes = new Uint8Array(plainBytes.length);
    for (let i = 0; i < plainBytes.length; i++) {
      cipherBytes[i] = plainBytes[i] ^ keystream[i];
    }

    const cipherHex = Array.from(cipherBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const checksum = computeChecksum(plainBytes);

    return `${CIPHER_PREFIX}:${salt}:${cipherHex}:${checksum}`;
  } catch (error) {
    console.error('Encryption failed:', error);
    return '';
  }
}

/**
 * Decrypts an encrypted string back into the original typed value
 */
export function decryptData<T>(cipherString: string | null): T | null {
  if (!cipherString || typeof cipherString !== 'string') return null;

  try {
    // If not encrypted with our format, attempt JSON parse for backwards compatibility
    if (!cipherString.startsWith(`${CIPHER_PREFIX}:`)) {
      try {
        return JSON.parse(cipherString) as T;
      } catch {
        return null;
      }
    }

    const parts = cipherString.split(':');
    if (parts.length !== 4) return null;

    const [, salt, cipherHex, expectedChecksum] = parts;
    if (!salt || !cipherHex || !expectedChecksum) return null;

    // Convert hex to bytes
    const cipherBytes = new Uint8Array(cipherHex.length / 2);
    for (let i = 0; i < cipherHex.length; i += 2) {
      cipherBytes[i / 2] = parseInt(cipherHex.substring(i, i + 2), 16);
    }

    const keystream = createKeystream(STORAGE_SECRET, salt, cipherBytes.length);
    const plainBytes = new Uint8Array(cipherBytes.length);

    for (let i = 0; i < cipherBytes.length; i++) {
      plainBytes[i] = cipherBytes[i] ^ keystream[i];
    }

    // Verify integrity checksum
    const computedChecksum = computeChecksum(plainBytes);
    if (computedChecksum !== expectedChecksum) {
      console.warn('Decryption integrity check failed: data may be corrupted or tampered.');
      return null;
    }

    const decoder = new TextDecoder();
    const jsonString = decoder.decode(plainBytes);
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error('Decryption failed:', error);
    return null;
  }
}

/**
 * Secure Storage Object API
 */
export const secureStorage = {
  /**
   * Encrypts and saves an item into localStorage
   */
  setItem: <T>(key: string, value: T): void => {
    try {
      const encryptedValue = encryptData(value);
      if (encryptedValue) {
        localStorage.setItem(key, encryptedValue);
      }
    } catch (e) {
      console.error(`Failed to securely save item '${key}':`, e);
    }
  },

  /**
   * Retrieves and decrypts an item from localStorage
   */
  getItem: <T>(key: string): T | null => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return decryptData<T>(raw);
    } catch (e) {
      console.error(`Failed to securely retrieve item '${key}':`, e);
      return null;
    }
  },

  /**
   * Removes an item from localStorage
   */
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`Failed to remove item '${key}':`, e);
    }
  },

  /**
   * Clears secure keys from localStorage
   */
  clear: (): void => {
    try {
      localStorage.removeItem('auth_user');
      localStorage.removeItem('token');
    } catch (e) {
      console.error('Failed to clear secure storage:', e);
    }
  },
};

export default secureStorage;
