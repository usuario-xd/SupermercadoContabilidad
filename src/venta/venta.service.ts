import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { adjustInventory } from '../common/inventory-adjustment';
import { normalizarOperacion } from '../common/normalizar-operacion';
import { Cliente } from '../cliente/entities/cliente.entity';
import { CreateVentaDto } from './dto/create-venta.dto';
import { UpdateVentaDto } from './dto/update-venta.dto';
import { Venta } from './entities/venta.entity';

@Injectable()
export class VentaService {
  constructor(
    @InjectRepository(Venta)
    private readonly ventaRepository: Repository<Venta>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateVentaDto): Promise<Venta> {
    dto = normalizarOperacion(dto);
    if (dto.TipoPago === 'QR') {
      throw new BadRequestException('El pago con QR ya no está disponible para las ventas.');
    }
    return this.dataSource.transaction(async (manager) => {
      const cliente = await manager.getRepository(Cliente).findOneBy({ id: dto.idCliente });
      if (!cliente) throw new NotFoundException(`Cliente con id ${dto.idCliente} no encontrado`);

      const { idCliente, ...fields } = dto;
      const venta = manager.getRepository(Venta).create({ ...fields, Fecha: new Date(), Cliente: cliente });
      const saved = await manager.getRepository(Venta).save(venta);
      if (saved.Estado !== 'Anulado') await adjustInventory(manager, saved.Items ?? [], -1);
      return saved;
    });
  }

  findAll(): Promise<Venta[]> {
    return this.ventaRepository.find({
      relations: { Cliente: true },
      order: { Fecha: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Venta> {
    const venta = await this.ventaRepository.findOne({
      where: { id },
      relations: { Cliente: true },
    });
    if (!venta) throw new NotFoundException(`Venta con id ${id} no encontrada`);
    return venta;
  }

  async update(id: number, dto: UpdateVentaDto): Promise<Venta> {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Venta);
      const venta = await repository.findOne({ where: { id }, relations: { Cliente: true } });
      if (!venta) throw new NotFoundException(`Venta con id ${id} no encontrada`);
      if (dto.Estado && dto.Estado !== 'Completado' && dto.Estado !== 'Anulado') {
        throw new BadRequestException('El estado de venta no es válido.');
      }
      if (dto.Pagado !== undefined) {
        const nuevoPago = Number(dto.Pagado);
        if (!Number.isFinite(nuevoPago) || nuevoPago < Number(venta.Pagado) || nuevoPago > Number(venta.Total)) {
          throw new BadRequestException('El pago acumulado debe estar entre el importe ya pagado y el total.');
        }
      }

      if (venta.Estado !== 'Anulado' && dto.Estado === 'Anulado') {
        await adjustInventory(manager, venta.Items ?? [], 1);
      } else if (venta.Estado === 'Anulado' && dto.Estado && dto.Estado !== 'Anulado') {
        await adjustInventory(manager, venta.Items ?? [], -1);
      }

      if (dto.Estado !== undefined) venta.Estado = dto.Estado;
      if (dto.Pagado !== undefined) venta.Pagado = dto.Pagado;
      return repository.save(venta);
    });
  }

  async remove(id: number): Promise<void> {
    const venta = await this.findOne(id);
    if (venta.Estado !== 'Anulado') {
      throw new BadRequestException('Anula la venta antes de eliminarla para restaurar el inventario.');
    }
    await this.ventaRepository.remove(venta);
  }
}
