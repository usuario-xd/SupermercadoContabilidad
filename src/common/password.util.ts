import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

function deriveKey(password: string, salt: string, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, length, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, 64);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export function isPasswordHashed(value: string): boolean {
  return value.startsWith('scrypt$');
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!isPasswordHashed(stored)) {
    const legacyHash = /^([\da-f]{32}):([\da-f]{128})$/i.exec(stored);
    if (legacyHash) {
      const expectedKey = Buffer.from(legacyHash[2], 'hex');
      const actualKey = await deriveKey(password, legacyHash[1], expectedKey.length);
      return timingSafeEqual(actualKey, expectedKey);
    }

    const provided = Buffer.from(password);
    const existing = Buffer.from(stored);
    return provided.length === existing.length && timingSafeEqual(provided, existing);
  }

  const [algorithm, salt, keyHex, ...extra] = stored.split('$');
  if (
    algorithm !== 'scrypt' ||
    !salt ||
    !keyHex ||
    extra.length > 0 ||
    !/^[\da-f]{128}$/i.test(keyHex)
  ) {
    return false;
  }

  const expectedKey = Buffer.from(keyHex, 'hex');
  const actualKey = await deriveKey(password, salt, expectedKey.length);
  return timingSafeEqual(actualKey, expectedKey);
}
