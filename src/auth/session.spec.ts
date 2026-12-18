import { createSessionToken, verifySessionToken } from './session';

describe('session tokens', () => {
  const originalSecret = process.env.AUTH_SECRET;

  beforeAll(() => {
    process.env.AUTH_SECRET = 'test-secret-with-at-least-32-characters';
  });

  afterAll(() => {
    if (originalSecret === undefined) {
      delete process.env.AUTH_SECRET;
    } else {
      process.env.AUTH_SECRET = originalSecret;
    }
  });

  it('validates a signed token and returns its user id', () => {
    const token = createSessionToken(42);

    expect(verifySessionToken(token)?.sub).toBe(42);
  });

  it('rejects a token with a modified signature', () => {
    const token = createSessionToken(42);
    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;

    expect(verifySessionToken(tampered)).toBeUndefined();
  });
});
