import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateDetalleVentaDto } from './dto/create-detalle-venta.dto';
import { DetalleVenta } from './entities/detalle-venta.entity';
import { Inventario } from '../inventario/entities/inventario.entity';

@Injectable()
export class DetalleVentaService {
  constructor(
    @InjectRepository(DetalleVenta)
    private readonly detalleVentaRepository: Repository<DetalleVenta>,
    @InjectRepository(Inventario)
    private readonly inventarioRepository: Repository<Inventario>,
  ) {}

  async create(
    createDetalleVentaDto: CreateDetalleVentaDto,
  ): Promise<DetalleVenta> {
    const inventario = await this.inventarioRepository.findOneBy({
      id: createDetalleVentaDto.idInventario,
    });
    if (!inventario) {
      throw new NotFoundException(
        `Inventario con id ${createDetalleVentaDto.idInventario} no encontrado`,
      );
    }

    const { Cantidad, PrecioUnitario } = createDetalleVentaDto;
    const detalle = this.detalleVentaRepository.create({
      Cantidad,
      PrecioUnitario,
      idInventario: inventario,
    });

    return this.detalleVentaRepository.save(detalle);
  }

  async findAll(): Promise<DetalleVenta[]> {
    return this.detalleVentaRepository.find({
      relations: { idInventario: true },
    });
  }

  async findOne(id: number): Promise<DetalleVenta> {
    const detalle = await this.detalleVentaRepository.findOne({
      where: { id },
      relations: { idInventario: true },
    });
    if (!detalle) {
      throw new NotFoundException(`DetalleVenta con id ${id} no encontrado`);
    }
    return detalle;
  }

  async update(
    id: number,
    updateDetalleVentaDto: Partial<CreateDetalleVentaDto>,
  ): Promise<DetalleVenta> {
    const detalle = await this.findOne(id);

    if (updateDetalleVentaDto.idInventario !== undefined) {
      const inventario = await this.inventarioRepository.findOneBy({
        id: updateDetalleVentaDto.idInventario,
      });
      if (!inventario) {
        throw new NotFoundException(
          `Inventario con id ${updateDetalleVentaDto.idInventario} no encontrado`,
        );
      }
      detalle.idInventario = inventario;
    }

    if (updateDetalleVentaDto.Cantidad !== undefined) {
      detalle.Cantidad = updateDetalleVentaDto.Cantidad;
    }

    if (updateDetalleVentaDto.PrecioUnitario !== undefined) {
      detalle.PrecioUnitario = updateDetalleVentaDto.PrecioUnitario;
    }

    return this.detalleVentaRepository.save(detalle);
  }

  async remove(id: number): Promise<void> {
    const detalle = await this.findOne(id);
    await this.detalleVentaRepository.remove(detalle);
  }
}