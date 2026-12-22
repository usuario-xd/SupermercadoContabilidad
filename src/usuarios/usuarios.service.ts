import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';
import { Sucursale } from '../sucursales/entities/sucursale.entity';
import {
  DatoUnico,
  guardarSinDuplicar,
  normalizarCorreo,
  soloNumeros,
  textoObligatorio,
  validarUnicos,
} from '../common/datos-unicos';
import { hashPassword } from '../common/password.util';

const MENSAJES_POR_INDICE = {
  UQ_usuarios_nombre: 'El nombre ya se encuentra registrado.',
  UQ_usuarios_ci: 'El CI ya se encuentra registrado.',
  UQ_usuarios_celular: 'El celular ya se encuentra registrado.',
  UQ_usuarios_email: 'El correo electrónico ya se encuentra registrado.',
};

type Identificadores = Partial<Pick<Usuario, 'nombre' | 'Ci' | 'Celular' | 'email'>>;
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
    const identificadores = this.normalizar({
      nombre: createUsuarioDto.nombre ?? '',
      Ci: createUsuarioDto.Ci ?? '',
      Celular: createUsuarioDto.Celular ?? '',
      email: createUsuarioDto.email ?? '',
    });
    await validarUnicos(this.usuariosRepository, this.datosUnicos(identificadores));
    const sucursal = await this.findSucursal(createUsuarioDto.idSucursal);
    const contraseña = await hashPassword(createUsuarioDto.Contraseña);
    const usuario = await guardarSinDuplicar(() => this.usuariosRepository.save(
      this.usuariosRepository.create({
        ...identificadores,
        Rol: createUsuarioDto.Rol,
        Sucursal: sucursal,
        Contraseña: contraseña,
      }),
    ), MENSAJES_POR_INDICE);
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
    const actual = await this.findOne(id);
    const { idSucursal, nombre, Ci, Celular, email, ...datosUsuario } = updateUsuarioDto;
    const identificadores = this.normalizar({ nombre, Ci, Celular, email }, actual);
    await validarUnicos(this.usuariosRepository, this.datosUnicos(identificadores), id);
    const cambios = {
      ...datosUsuario,
      ...identificadores,
      ...(updateUsuarioDto.Contraseña !== undefined
        ? { Contraseña: await hashPassword(updateUsuarioDto.Contraseña) }
        : {}),
      ...(idSucursal !== undefined
        ? { Sucursal: await this.findSucursal(idSucursal) }
        : {}),
    };
    await guardarSinDuplicar(() => this.usuariosRepository.update(id, cambios), MENSAJES_POR_INDICE);
    return this.findOne(id);
  }

  async remove(id: number) {
    const result = await this.usuariosRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    return result;
  }

  /** Limpia y valida los campos enviados; un CI o celular antiguo que no cambió se respeta. */
  private normalizar(dto: UpdateUsuarioDto, actual?: UsuarioPublico): Identificadores {
    const limpio: Identificadores = {};
    if (dto.Celular !== undefined && dto.Celular !== actual?.Celular) {
      limpio.Celular = soloNumeros(dto.Celular, 'El celular debe contener solo números.');
    }
    if (dto.Ci !== undefined && dto.Ci !== actual?.Ci) {
      limpio.Ci = soloNumeros(dto.Ci, 'El CI debe contener solo números.');
    }
    if (dto.nombre !== undefined) limpio.nombre = textoObligatorio(dto.nombre, 'El nombre es obligatorio.');
    if (dto.email !== undefined) {
      limpio.email = normalizarCorreo(textoObligatorio(dto.email, 'El correo electrónico es obligatorio.'));
    }
    return limpio;
  }

  private datosUnicos(datos: Identificadores): DatoUnico<Usuario>[] {
    const unicos: DatoUnico<Usuario>[] = [];
    if (datos.Ci !== undefined) unicos.push({ where: { Ci: datos.Ci }, mensaje: MENSAJES_POR_INDICE.UQ_usuarios_ci });
    if (datos.Celular !== undefined) unicos.push({ where: { Celular: datos.Celular }, mensaje: MENSAJES_POR_INDICE.UQ_usuarios_celular });
    if (datos.email !== undefined) unicos.push({ where: { email: datos.email }, mensaje: MENSAJES_POR_INDICE.UQ_usuarios_email });
    if (datos.nombre !== undefined) unicos.push({ where: { nombre: datos.nombre }, mensaje: MENSAJES_POR_INDICE.UQ_usuarios_nombre });
    return unicos;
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
