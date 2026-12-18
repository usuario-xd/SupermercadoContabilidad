import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from './public.decorator';
import { readSessionCookie, SessionClaims, verifySessionToken } from './session';

export interface AuthenticatedRequest extends Request {
  session: SessionClaims;
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readSessionCookie(request.headers.cookie);
    if (!token) {
      throw new UnauthorizedException('Inicia sesión para continuar');
    }

    const session = verifySessionToken(token);
    if (!session) {
      throw new UnauthorizedException('La sesión no es válida o ha vencido');
    }

    request.session = session;
    return true;
  }
}
