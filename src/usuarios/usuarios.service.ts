import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';
import { Sucursale } from '../sucursales/entities/sucursale.entity';
import { hashPassword } from '../common/password.util';

type UsuarioPublico = Pick<Usuario, 'id' | 'nombre' | 'Celular' | 'Ci' | 'email' | 'Rol'> & {
  sucursal: string;
};

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
    @InjectRepository(Sucursale)
    private readonly sucursalesRepository: Repository<Sucursale>,
  ) {}

  async create(createUsuarioDto: CreateUsuarioDto): Promise<UsuarioPublico> {
    const sucursal = await this.findSucursal(createUsuarioDto.idSucursal);
    const usuario = await this.usuariosRepository.save(
      this.usuariosRepository.create({
        nombre: createUsuarioDto.nombre,
        Celular: createUsuarioDto.Celular,
        Ci: createUsuarioDto.Ci,
        email: createUsuarioDto.email,
        Rol: createUsuarioDto.Rol,
        Sucursal: sucursal,
        Contraseña: await hashPassword(createUsuarioDto.Contraseña),
      }),
    );
    return this.toPublico(usuario);
  }

  async findAll(): Promise<UsuarioPublico[]> {
    const usuarios = await this.usuariosRepository.find({
      relations: { Sucursal: true },
    });
    return usuarios.map((usuario) => this.toPublico(usuario));
  }

  async findOne(id: number): Promise<UsuarioPublico> {
    const usuario = await this.usuariosRepository.findOne({
      where: { id },
      relations: { Sucursal: true },
    });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    return this.toPublico(usuario);
  }

  async update(
    id: number,
    updateUsuarioDto: UpdateUsuarioDto,
  ): Promise<UsuarioPublico> {
    await this.findOne(id);
    const { idSucursal, ...datosUsuario } = updateUsuarioDto;
    const cambios = {
      ...datosUsuario,
      ...(updateUsuarioDto.Contraseña !== undefined
        ? { Contraseña: await hashPassword(updateUsuarioDto.Contraseña) }
        : {}),
      ...(idSucursal !== undefined
        ? { Sucursal: await this.findSucursal(idSucursal) }
        : {}),
    };
    await this.usuariosRepository.update(id, cambios);
    return this.findOne(id);
  }

  async remove(id: number) {
    const result = await this.usuariosRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    return result;
  }

  private toPublico(usuario: Usuario): UsuarioPublico {
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      Celular: usuario.Celular,
      Ci: usuario.Ci,
      email: usuario.email,
      Rol: usuario.Rol,
      sucursal: usuario.Sucursal?.ubicacion ?? 'Sin asignar',
    };
  }

  private async findSucursal(id: number): Promise<Sucursale> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestException('Selecciona una sucursal válida');
    }
    const sucursal = await this.sucursalesRepository.findOneBy({ id });
    if (!sucursal) {
      throw new NotFoundException(`Sucursal con id ${id} no encontrada`);
    }
    return sucursal;
  }
}
