import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { adjustInventory } from '../common/inventory-adjustment';
import { normalizarOperacion } from '../common/normalizar-operacion';
import { Producto } from '../producto/entities/producto.entity';
import { Proveedor } from '../proveedor/entities/proveedor.entity';
import { CreateCompraDto } from './dto/create-compra.dto';
import { UpdateCompraDto } from './dto/update-compra.dto';
import { Compra } from './entities/compra.entity';

@Injectable()
export class CompraService {
  constructor(
    @InjectRepository(Compra)
    private readonly compraRepository: Repository<Compra>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCompraDto): Promise<Compra> {
    dto = normalizarOperacion(dto);
    return this.dataSource.transaction(async (manager) => {
      const proveedor = await manager.getRepository(Proveedor).findOneBy({ id: dto.idProveedor });
      if (!proveedor) throw new NotFoundException(`Proveedor con id ${dto.idProveedor} no encontrado`);

      const productos = await manager.getRepository(Producto).find({
        where: { id: In([...new Set(dto.Items.map((item) => item.productoId))]) },
        relations: { Proveedor: true },
      });
      const productosPorId = new Map(productos.map((producto) => [producto.id, producto]));
      for (const item of dto.Items) {
        const producto = productosPorId.get(item.productoId);
        if (!producto) {
          throw new NotFoundException(`Producto con id ${item.productoId} no encontrado`);
        }
        if (producto.Proveedor?.id !== proveedor.id) {
          throw new BadRequestException(`El proveedor seleccionado no ofrece el producto "${producto.nombre}".`);
        }
      }

      const { idProveedor, ...fields } = dto;
      const compra = manager.getRepository(Compra).create({
        ...fields,
        Fecha: new Date(),
        Proveedor: proveedor,
      });
      const saved = await manager.getRepository(Compra).save(compra);
      if (saved.Estado !== 'Anulado') {
        await adjustInventory(manager, saved.Items, 1);
      }
      return saved;
    });
  }

  findAll(): Promise<Compra[]> {
    return this.compraRepository.find({
      relations: { Proveedor: true },
      order: { Fecha: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Compra> {
    const compra = await this.compraRepository.findOne({
      where: { id },
      relations: { Proveedor: true },
    });
    if (!compra) throw new NotFoundException(`Compra con id ${id} no encontrada`);
    return compra;
  }

  async update(id: number, dto: UpdateCompraDto): Promise<Compra> {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Compra);
      const compra = await repository.findOne({ where: { id }, relations: { Proveedor: true } });
      if (!compra) throw new NotFoundException(`Compra con id ${id} no encontrada`);
      if (dto.Estado && dto.Estado !== 'Completado' && dto.Estado !== 'Anulado') {
        throw new BadRequestException('El estado de compra no es válido.');
      }
      if (dto.Pagado !== undefined) {
        const nuevoPago = Number(dto.Pagado);
        if (!Number.isFinite(nuevoPago) || nuevoPago < Number(compra.Pagado) || nuevoPago > Number(compra.Total)) {
          throw new BadRequestException('El pago acumulado debe estar entre el importe ya pagado y el total.');
        }
      }

      if (compra.Estado === 'Anulado' && dto.Estado && dto.Estado !== 'Anulado') {
        await adjustInventory(manager, compra.Items, 1);
      } else if (compra.Estado !== 'Anulado' && dto.Estado === 'Anulado') {
        await adjustInventory(manager, compra.Items, -1);
      }
      if (dto.Estado !== undefined) compra.Estado = dto.Estado;
      if (dto.Pagado !== undefined) compra.Pagado = dto.Pagado;
      return repository.save(compra);
    });
  }

  async remove(id: number): Promise<void> {
    const compra = await this.findOne(id);
    if (compra.Estado !== 'Anulado') {
      throw new BadRequestException('Anula la compra antes de eliminarla para revertir el inventario.');
    }
    await this.compraRepository.remove(compra);
  }

}
