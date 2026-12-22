import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DatoUnico,
  guardarSinDuplicar,
  normalizarCorreo,
  textoObligatorio,
  validarUnicos,
} from '../common/datos-unicos';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Cliente } from './entities/cliente.entity';

const CI_REPETIDO = 'Ya existe un cliente con ese carnet.';
const TELEFONO_REPETIDO = 'Ya existe un cliente con ese teléfono.';
const NOMBRE_REPETIDO = 'Ya existe un cliente con ese nombre y apellido.';
const CORREO_REPETIDO = 'Ya existe un cliente con ese correo electrónico.';
const MENSAJES_POR_INDICE = {
  UQ_clientes_ci: CI_REPETIDO,
  UQ_clientes_telefono: TELEFONO_REPETIDO,
  UQ_clientes_nombre: NOMBRE_REPETIDO,
};
const TELEFONO_MAXIMO = 2_147_483_647; // la columna es de tipo int

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}

  async create(createClienteDto: CreateClienteDto): Promise<Cliente> {
    const datos = {
      ...createClienteDto,
      ...this.normalizar({
        ...createClienteDto,
        Nombre: createClienteDto.Nombre ?? '',
        Apellido: createClienteDto.Apellido ?? '',
        Ci: createClienteDto.Ci ?? '',
        NumeroReferecnia: createClienteDto.NumeroReferecnia ?? 0,
        Correo: createClienteDto.Correo ?? '',
      }),
    };
    await validarUnicos(this.clienteRepository, this.datosUnicos(datos, datos));
    return guardarSinDuplicar(
      () => this.clienteRepository.save(this.clienteRepository.create(datos)),
      MENSAJES_POR_INDICE,
    );
  }

  findAll(): Promise<Cliente[]> {
    return this.clienteRepository.find();
  }

  async findOne(id: number): Promise<Cliente> {
    const cliente = await this.clienteRepository.findOneBy({ id });
    if (!cliente) {
      throw new NotFoundException(`Cliente con id ${id} no encontrado`);
    }
    return cliente;
  }

  async update(
    id: number,
    updateClienteDto: UpdateClienteDto,
  ): Promise<Cliente> {
    const cliente = await this.findOne(id);
    const cambios = { ...updateClienteDto, ...this.normalizar(updateClienteDto) };
    const actualizado = this.clienteRepository.merge(cliente, cambios);
    await validarUnicos(this.clienteRepository, this.datosUnicos(cambios, actualizado), id);
    return guardarSinDuplicar(
      () => this.clienteRepository.save(actualizado),
      MENSAJES_POR_INDICE,
    );
  }

  async remove(id: number) {
    const result = await this.clienteRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Cliente con id ${id} no encontrado`);
    }
    return result;
  }

  /** Limpia y valida solo los campos que se enviaron. */
  private normalizar(dto: UpdateClienteDto): UpdateClienteDto {
    const limpio: UpdateClienteDto = {};
    if (dto.Nombre !== undefined) limpio.Nombre = textoObligatorio(dto.Nombre, 'El nombre es obligatorio.');
    if (dto.Apellido !== undefined) limpio.Apellido = textoObligatorio(dto.Apellido, 'El apellido es obligatorio.');
    if (dto.Ci !== undefined) limpio.Ci = textoObligatorio(dto.Ci, 'El carnet es obligatorio.').toUpperCase();
    if (dto.Correo !== undefined) limpio.Correo = normalizarCorreo(dto.Correo);
    if (dto.NumeroReferecnia !== undefined) {
      const telefono = Number(dto.NumeroReferecnia);
      if (!Number.isInteger(telefono) || telefono <= 0 || telefono > TELEFONO_MAXIMO) {
        throw new BadRequestException('El teléfono no es válido: escribe solo números, sin código de país.');
      }
      limpio.NumeroReferecnia = telefono;
    }
    return limpio;
  }

  private datosUnicos(cambios: UpdateClienteDto, completo: { Nombre: string; Apellido: string } | UpdateClienteDto): DatoUnico<Cliente>[] {
    const datos: DatoUnico<Cliente>[] = [];
    if (cambios.Ci !== undefined) datos.push({ where: { Ci: cambios.Ci }, mensaje: CI_REPETIDO });
    if (cambios.NumeroReferecnia !== undefined) {
      datos.push({ where: { NumeroReferecnia: cambios.NumeroReferecnia }, mensaje: TELEFONO_REPETIDO });
    }
    if (cambios.Correo) datos.push({ where: { Correo: cambios.Correo }, mensaje: CORREO_REPETIDO });
    if (cambios.Nombre !== undefined || cambios.Apellido !== undefined) {
      datos.push({ where: { Nombre: completo.Nombre, Apellido: completo.Apellido }, mensaje: NOMBRE_REPETIDO });
    }
    return datos;
  }
}
