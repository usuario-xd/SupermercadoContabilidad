import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInventarioDto } from './dto/create-inventario.dto';
import { UpdateInventarioDto } from './dto/update-inventario.dto';
import { Inventario } from './entities/inventario.entity';
import { Producto } from '../producto/entities/producto.entity';

@Injectable()
export class InventarioService {
  constructor(
    @InjectRepository(Inventario)
    private readonly inventarioRepository: Repository<Inventario>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async create(createInventarioDto: CreateInventarioDto): Promise<Inventario> {
    if (!Number.isSafeInteger(createInventarioDto.idProducto) || createInventarioDto.idProducto <= 0) {
      throw new BadRequestException('Selecciona un producto válido.');
    }

    const producto = await this.productoRepository.findOneBy({ id: createInventarioDto.idProducto });
    if (!producto) {
      throw new NotFoundException(`Producto con id ${createInventarioDto.idProducto} no encontrado`);
    }

    const existente = await this.inventarioRepository.findOne({
      where: { Producto: { id: producto.id } },
    });
    if (existente) {
      throw new BadRequestException('El producto ya tiene un registro de inventario. Actualiza el existente.');
    }

    const { idProducto: _idProducto, ...datos } = createInventarioDto;
    const inventario = await this.inventarioRepository.save(
      this.inventarioRepository.create({ ...datos, Producto: producto }),
    );
    return this.findOne(inventario.id);
  }

  findAll(): Promise<Inventario[]> {
    return this.inventarioRepository.find({
      relations: { Producto: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Inventario> {
    const inventario = await this.inventarioRepository.findOne({
      where: { id },
      relations: { Producto: true },
    });
    if (!inventario) {
      throw new NotFoundException(`Inventario con id ${id} no encontrado`);
    }
    return inventario;
  }

  async update(
    id: number,
    updateInventarioDto: UpdateInventarioDto,
  ): Promise<Inventario> {
    const inventario = await this.findOne(id);
    await this.inventarioRepository.save(
      this.inventarioRepository.merge(inventario, updateInventarioDto),
    );
    return this.findOne(id);
  }

  async remove(id: number) {
    const result = await this.inventarioRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Inventario con id ${id} no encontrado`);
    }
    return result;
  }
}
