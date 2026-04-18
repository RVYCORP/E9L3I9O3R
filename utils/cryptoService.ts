
/**
 * 🕀 [CRYPTO SERVICE - THE CRYSTAL CRYPT]
 * 🕀 [STATUS: SANCTIFIED]
 * Implements AES-GCM 256 for local encryption of scrolls.
 * Seeded by the RAY ID (Possession Key).
 */

const ALGO = 'AES-GCM';
const KEY_LEN = 256;

/**
 * Derives a cryptographic key from a plain text secret (RAY ID).
 */
async function deriveKey(secret: string, salt: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );
  
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: ALGO, length: KEY_LEN },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts data into a hex string.
 */
export async function encryptScroll(text: string, rayId: string): Promise<string> {
  const encoder = new TextEncoder();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(rayId, 'ELIOR-SALT-01');
  
  const encrypted = await window.crypto.subtle.encrypt(
    { name: ALGO, iv },
    key,
    encoder.encode(text)
  );
  
  const encryptedArray = new Uint8Array(encrypted);
  const result = new Uint8Array(iv.length + encryptedArray.length);
  result.set(iv);
  result.set(encryptedArray, iv.length);
  
  return Array.from(result).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Decrypts data from a hex string.
 */
export async function decryptScroll(hex: string, rayId: string): Promise<string> {
  const decoder = new TextDecoder();
  const combined = new Uint8Array(hex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
  
  const iv = combined.slice(0, 12);
  const encrypted = combined.slice(12);
  const key = await deriveKey(rayId, 'ELIOR-SALT-01');
  
  const decrypted = await window.crypto.subtle.decrypt(
    { name: ALGO, iv },
    key,
    encrypted
  );
  
  return decoder.decode(decrypted);
}

/**
 * Generates a "Blinded Index" - a unique hash of the RAY ID that doesn't reveal the RAY ID.
 * Used for looking up encrypted blobs on the blind relay.
 */
export async function deriveBlindedIndex(rayId: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(rayId + 'JERICHO-INDEX-SALT');
  const hash = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generates a new random RAY ID if needed.
 */
export function generateRayId(): string {
    const segments = 4;
    const array = new Uint32Array(segments);
    window.crypto.getRandomValues(array);
    return Array.from(array).map(n => n.toString(36).toUpperCase()).join('-');
}
