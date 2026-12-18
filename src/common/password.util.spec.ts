import { hashPassword, verifyPassword } from './password.util';

describe('password utilities', () => {
  it('verifies a password against its scrypt hash', async () => {
    const hash = await hashPassword('correct-password');

    await expect(verifyPassword('correct-password', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-password', hash)).resolves.toBe(false);
  });

  it('supports existing plaintext passwords for migration on login', async () => {
    await expect(verifyPassword('legacy-password', 'legacy-password')).resolves.toBe(true);
    await expect(verifyPassword('wrong-password', 'legacy-password')).resolves.toBe(false);
  });

  it('supports the legacy scrypt format used by the user seeder', async () => {
    const hash = await hashPassword('seeded-password');
    const [, salt, key] = hash.split('$');
    const legacyHash = `${salt}:${key}`;

    await expect(verifyPassword('seeded-password', legacyHash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-password', legacyHash)).resolves.toBe(false);
  });
});
