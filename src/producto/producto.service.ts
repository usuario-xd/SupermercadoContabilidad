import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Inventario } from '../inventario/entities/inventario.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';

export type ProductoConStock = Producto & { costo: string; stock: number; stockMinimo: number };

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateProductoDto): Promise<ProductoConStock> {
    const producto = await this.dataSource.transaction(async (manager) => {
      const { stock, stockMinimo, ...datos } = dto;
      const repository = manager.getRepository(Producto);
      const saved = await repository.save(repository.create(datos));
      const inventarioRepository = manager.getRepository(Inventario);
      await inventarioRepository.save(inventarioRepository.create({
        stock,
        stockMinimo,
        Precio: '0.00',
        Producto: saved,
      }));
      return saved;
    });
    return this.findOne(producto.id);
  }

  async findAll(): Promise<ProductoConStock[]> {
    const productos = await this.productoRepository.find({
      relations: { Inventario: true, Proveedor: true },
      order: { id: 'ASC' },
    });
    return productos.map((producto) => this.toView(producto));
  }

  async findOne(id: number): Promise<ProductoConStock> {
    const producto = await this.productoRepository.findOne({
      where: { id },
      relations: { Inventario: true, Proveedor: true },
    });
    if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);
    return this.toView(producto);
  }

  async update(id: number, dto: UpdateProductoDto): Promise<ProductoConStock> {
    await this.dataSource.transaction(async (manager) => {
      const productRepository = manager.getRepository(Producto);
      const producto = await productRepository.findOne({
        where: { id },
        relations: { Inventario: true },
      });
      if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);

      const { stock, stockMinimo, ...datos } = dto;
      productRepository.merge(producto, datos);
      await productRepository.save(producto);

      if (stock !== undefined || stockMinimo !== undefined) {
        const inventoryRepository = manager.getRepository(Inventario);
        const records = producto.Inventario ?? [];
        const primary = records[0];
        if (primary) {
          primary.stock = stock ?? records.reduce((sum, item) => sum + item.stock, 0);
          primary.stockMinimo = stockMinimo ?? records.reduce((sum, item) => sum + item.stockMinimo, 0);
          for (const extra of records.slice(1)) {
            extra.stock = 0;
            extra.stockMinimo = 0;
            await inventoryRepository.save(extra);
          }
          await inventoryRepository.save(primary);
        } else {
          await inventoryRepository.save(inventoryRepository.create({
            stock: stock ?? 0,
            stockMinimo: stockMinimo ?? 0,
            Precio: '0.00',
            Producto: producto,
          }));
        }
      }
    });
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const producto = await this.productoRepository.findOne({
      where: { id },
      relations: { Inventario: true },
    });
    if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);

    await this.dataSource.transaction(async (manager) => {
      const inventarioRepository = manager.getRepository(Inventario);
      if (producto.Inventario?.length) {
        await inventarioRepository.remove(producto.Inventario);
      }
      await manager.getRepository(Producto).remove(producto);
    });
  }

  private toView(producto: Producto): ProductoConStock {
    const inventarios = producto.Inventario ?? [];
    const costo = inventarios[0]?.Precio ?? '0.00';
    return {
      ...producto,
      costo,
      stock: inventarios.reduce((sum, item) => sum + item.stock, 0),
      stockMinimo: inventarios.reduce((sum, item) => sum + item.stockMinimo, 0),
    };
  }
}
