import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DatoUnico,
  guardarSinDuplicar,
  normalizarCorreo,
  soloNumeros,
  textoObligatorio,
  validarUnicos,
} from '../common/datos-unicos';
import { CreateProveedorDto } from './dto/create-proveedor.dto';
import { UpdateProveedorDto } from './dto/update-proveedor.dto';
import { Proveedor } from './entities/proveedor.entity';

const NIT_REPETIDO = 'el NIT ya se encuentra registrado';
const TELEFONO_REPETIDO = 'Ya existe un proveedor con ese teléfono.';
const NOMBRE_REPETIDO = 'Ya existe un proveedor con ese nombre y apellido.';
const CORREO_REPETIDO = 'Ya existe un proveedor con ese correo electrónico.';
const MENSAJES_POR_INDICE = {
  UQ_provedoor_nit: NIT_REPETIDO,
  UQ_provedoor_telefono: TELEFONO_REPETIDO,
  UQ_provedoor_nombre: NOMBRE_REPETIDO,
};

type DatosProveedor = Partial<Omit<Proveedor, 'id' | 'Producto'>>;

@Injectable()
export class ProveedorService {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedorRepository: Repository<Proveedor>,
  ) {}

  async create(createProveedorDto: CreateProveedorDto): Promise<Proveedor> {
    const datos = this.normalizar({
      ...createProveedorDto,
      Nit: createProveedorDto.Nit ?? '',
      telefono: createProveedorDto.telefono ?? '',
      nombre: createProveedorDto.nombre ?? '',
      apellido: createProveedorDto.apellido ?? '',
      Correo: createProveedorDto.Correo ?? '',
      Producto_que_provee: createProveedorDto.Producto_que_provee ?? '',
    });
    await validarUnicos(this.proveedorRepository, this.datosUnicos(datos, datos));
    return guardarSinDuplicar(
      () => this.proveedorRepository.save(this.proveedorRepository.create(datos)),
      MENSAJES_POR_INDICE,
    );
  }

  findAll(): Promise<Proveedor[]> {
    return this.proveedorRepository.find();
  }

  async findOne(id: number): Promise<Proveedor> {
    const proveedor = await this.proveedorRepository.findOneBy({ id });
    if (!proveedor) {
      throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    }
    return proveedor;
  }

  async update(
    id: number,
    updateProveedorDto: UpdateProveedorDto,
  ): Promise<Proveedor> {
    const proveedor = await this.findOne(id);
    const cambios = this.normalizar(updateProveedorDto, proveedor);
    const actualizado = this.proveedorRepository.merge(proveedor, cambios);
    await validarUnicos(this.proveedorRepository, this.datosUnicos(cambios, actualizado), id);
    return guardarSinDuplicar(
      () => this.proveedorRepository.save(actualizado),
      MENSAJES_POR_INDICE,
    );
  }

  async remove(id: number) {
    const result = await this.proveedorRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    }
    return result;
  }

  /** Limpia y valida los campos enviados; un número antiguo que no cambió se respeta. */
  private normalizar(dto: UpdateProveedorDto, actual?: Proveedor): DatosProveedor {
    const { Nit, telefono, nombre, apellido, Correo, ...resto } = dto;
    const limpio: DatosProveedor = { ...resto };
    if (Nit !== undefined && Nit !== actual?.Nit) limpio.Nit = soloNumeros(Nit, 'Error de registro NIT');
    if (telefono !== undefined && telefono !== actual?.telefono) {
      limpio.telefono = soloNumeros(telefono, 'El teléfono debe contener solo números.');
    }
    if (nombre !== undefined) limpio.nombre = textoObligatorio(nombre, 'El nombre es obligatorio.');
    if (apellido !== undefined) limpio.apellido = textoObligatorio(apellido, 'El apellido es obligatorio.');
    if (Correo !== undefined) limpio.Correo = normalizarCorreo(Correo);
    return limpio;
  }

  private datosUnicos(cambios: DatosProveedor, completo: DatosProveedor): DatoUnico<Proveedor>[] {
    const datos: DatoUnico<Proveedor>[] = [];
    if (cambios.Nit !== undefined) datos.push({ where: { Nit: cambios.Nit }, mensaje: NIT_REPETIDO });
    if (cambios.telefono !== undefined) datos.push({ where: { telefono: cambios.telefono }, mensaje: TELEFONO_REPETIDO });
    if (cambios.Correo) datos.push({ where: { Correo: cambios.Correo }, mensaje: CORREO_REPETIDO });
    if (cambios.nombre !== undefined || cambios.apellido !== undefined) {
      datos.push({ where: { nombre: completo.nombre, apellido: completo.apellido }, mensaje: NOMBRE_REPETIDO });
    }
    return datos;
  }
}
