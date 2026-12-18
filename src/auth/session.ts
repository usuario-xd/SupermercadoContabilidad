import { createHmac, timingSafeEqual } from 'node:crypto';
import { InternalServerErrorException } from '@nestjs/common';

export const SESSION_COOKIE = 'supermercado_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60;

export interface SessionClaims {
  sub: number;
  iat: number;
  exp: number;
}

function authSecret(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new InternalServerErrorException(
      'Configura AUTH_SECRET con al menos 32 caracteres en el entorno del backend.',
    );
  }
  return Buffer.from(secret);
}

function signature(payload: string): string {
  return createHmac('sha256', authSecret()).update(payload).digest('base64url');
}

export function createSessionToken(userId: number): string {
  const now = Math.floor(Date.now() / 1000);
  const claims: SessionClaims = {
    sub: userId,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  return `${payload}.${signature(payload)}`;
}

export function verifySessionToken(token: string): SessionClaims | undefined {
  const [payload, providedSignature, ...extra] = token.split('.');
  if (!payload || !providedSignature || extra.length > 0) return undefined;

  const expectedSignature = Buffer.from(signature(payload), 'base64url');
  const receivedSignature = Buffer.from(providedSignature, 'base64url');
  if (
    receivedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    return undefined;
  }

  let claims: unknown;
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return undefined;
  }

  if (typeof claims !== 'object' || claims === null) {
    return undefined;
  }

  const sub = 'sub' in claims ? claims.sub : undefined;
  const iat = 'iat' in claims ? claims.iat : undefined;
  const exp = 'exp' in claims ? claims.exp : undefined;
  if (
    typeof sub !== 'number' ||
    typeof iat !== 'number' ||
    typeof exp !== 'number' ||
    !Number.isSafeInteger(sub) ||
    !Number.isSafeInteger(iat) ||
    !Number.isSafeInteger(exp) ||
    sub <= 0 ||
    iat > Math.floor(Date.now() / 1000) ||
    exp <= iat ||
    exp <= Math.floor(Date.now() / 1000)
  ) {
    return undefined;
  }

  return { sub, iat, exp };
}

export function sessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function expiredSessionCookie(): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`;
}

export function readSessionCookie(cookieHeader?: string): string | undefined {
  const prefix = `${SESSION_COOKIE}=`;
  return cookieHeader
    ?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
}
