import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { IS_PUBLIC_KEY } from './public.decorator';
import type { AuthenticatedRequest } from './session.guard';
import {
  almaceneroPuedeAcceder,
  cajeroPuedeAcceder,
  contadorPuedeAcceder,
  esAlmacenero,
  esCajero,
  esContador,
} from './role-access';

@Injectable()
export class RolePermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest & Request>();
    if (!request.session?.sub) {
      throw new UnauthorizedException('Inicia sesión para continuar');
    }

    const usuario = await this.usuariosRepository.findOne({
      where: { id: request.session.sub },
      select: { id: true, Rol: true },
    });
    if (!usuario) {
      throw new UnauthorizedException('La cuenta de usuario ya no existe');
    }

    if (esCajero(usuario.Rol)) {
      const path = `${request.baseUrl}${request.path}`;
      if (!cajeroPuedeAcceder(request.method, path)) {
        throw new ForbiddenException('Tu rol de Cajero no tiene permiso para esta acción');
      }
    } else if (esAlmacenero(usuario.Rol)) {
      const path = `${request.baseUrl}${request.path}`;
      if (!almaceneroPuedeAcceder(request.method, path, request.body)) {
        throw new ForbiddenException('Tu rol de Almacenero no tiene permiso para esta acción');
      }
    } else if (esContador(usuario.Rol)) {
      const path = `${request.baseUrl}${request.path}`;
      if (!contadorPuedeAcceder(request.method, path)) {
        throw new ForbiddenException('Tu rol de Contador no tiene permiso para esta acción');
      }
    }

    return true;
  }
}
