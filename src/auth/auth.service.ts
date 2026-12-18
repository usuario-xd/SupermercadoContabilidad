import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { hashPassword, isPasswordHashed, verifyPassword } from '../common/password.util';
import { createSessionToken } from './session';
import { LoginDto } from './dto/login.dto';

export type AuthUser = Pick<Usuario, 'id' | 'nombre' | 'email' | 'Rol'> & {
  sucursal: string;
};

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async login(dto: LoginDto): Promise<{ usuario: AuthUser; token: string }> {
    if (
      !dto ||
      typeof dto.email !== 'string' ||
      typeof dto.password !== 'string' ||
      !dto.email.trim()
    ) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const email = dto.email.trim().toLowerCase();
    const usuario = await this.usuariosRepository
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.Sucursal', 'sucursal')
      .addSelect('usuario.Contraseña')
      .where('LOWER(usuario.email) = :email', { email })
      .getOne();

    if (
      !usuario ||
      typeof usuario.Contraseña !== 'string' ||
      !(await verifyPassword(dto.password, usuario.Contraseña))
    ) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    if (!isPasswordHashed(usuario.Contraseña)) {
      usuario.Contraseña = await hashPassword(dto.password);
      await this.usuariosRepository.save(usuario);
    }

    return {
      usuario: this.toAuthUser(usuario),
      token: createSessionToken(usuario.id),
    };
  }

  async findAuthenticatedUser(id: number): Promise<AuthUser> {
    const usuario = await this.usuariosRepository.findOne({
      where: { id },
      relations: { Sucursal: true },
    });
    if (!usuario) {
      throw new UnauthorizedException('La cuenta de usuario ya no existe');
    }
    return this.toAuthUser(usuario);
  }

  private toAuthUser(usuario: Usuario): AuthUser {
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      Rol: usuario.Rol,
      sucursal: usuario.Sucursal?.ubicacion ?? 'Sin asignar',
    };
  }
}
