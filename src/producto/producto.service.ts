import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { DatoUnico, guardarSinDuplicar, textoObligatorio, validarUnicos } from '../common/datos-unicos';
import { Inventario } from '../inventario/entities/inventario.entity';
import { Proveedor } from '../proveedor/entities/proveedor.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';

const CODIGO_REPETIDO = 'Ya existe un producto con ese código.';
const NOMBRE_REPETIDO = 'Ya existe un producto con ese nombre.';
const MENSAJES_POR_INDICE = {
  IDX_2da210b34325c2319d784a32d4: CODIGO_REPETIDO,
  UQ_productos_nombre: NOMBRE_REPETIDO,
};

export type ProductoConStock = Producto & { costo: string; stock: number; stockMinimo: number };

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateProductoDto): Promise<ProductoConStock> {
    const producto = await guardarSinDuplicar(() => this.dataSource.transaction(async (manager) => {
      const { stock, stockMinimo, idProveedor, ...datos } = dto;
      const repository = manager.getRepository(Producto);
      const codigo = textoObligatorio(datos.codigo, 'El código es obligatorio.');
      const nombre = textoObligatorio(datos.nombre, 'El nombre es obligatorio.');
      const fechaIngreso = new Date();
      this.validarVencimiento(datos.fechaVencimiento, fechaIngreso);
      await validarUnicos(repository, this.datosUnicos({ codigo, nombre }));
      const saved = await repository.save(repository.create({
        ...datos,
        codigo,
        nombre,
        fechaIngreso,
        Proveedor: await this.buscarProveedor(manager, idProveedor),
      }));
      const inventarioRepository = manager.getRepository(Inventario);
      await inventarioRepository.save(inventarioRepository.create({
        stock,
        stockMinimo,
        Precio: '0.00',
        Producto: saved,
      }));
      return saved;
    }), MENSAJES_POR_INDICE);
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
    await guardarSinDuplicar(() => this.dataSource.transaction(async (manager) => {
      const productRepository = manager.getRepository(Producto);
      const producto = await productRepository.findOne({
        where: { id },
        relations: { Inventario: true },
      });
      if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);

      const { stock, stockMinimo, idProveedor, ...datos } = dto;
      delete datos.fechaIngreso; // la fecha de ingreso se fija al registrar y no se modifica
      const cambios: { codigo?: string; nombre?: string } = {};
      if (datos.codigo !== undefined) cambios.codigo = textoObligatorio(datos.codigo, 'El código es obligatorio.');
      if (datos.nombre !== undefined) cambios.nombre = textoObligatorio(datos.nombre, 'El nombre es obligatorio.');
      if (datos.fechaVencimiento !== undefined) this.validarVencimiento(datos.fechaVencimiento, producto.fechaIngreso);
      await validarUnicos(productRepository, this.datosUnicos(cambios), id);
      productRepository.merge(producto, datos, cambios);
      if (idProveedor !== undefined) producto.Proveedor = await this.buscarProveedor(manager, idProveedor);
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
    }), MENSAJES_POR_INDICE);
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

  private datosUnicos({ codigo, nombre }: { codigo?: string; nombre?: string }): DatoUnico<Producto>[] {
    const datos: DatoUnico<Producto>[] = [];
    if (codigo !== undefined) datos.push({ where: { codigo }, mensaje: CODIGO_REPETIDO });
    if (nombre !== undefined) datos.push({ where: { nombre }, mensaje: NOMBRE_REPETIDO });
    return datos;
  }

  private async buscarProveedor(manager: EntityManager, id: number): Promise<Proveedor> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestException('Selecciona el proveedor que vende este producto.');
    }
    const proveedor = await manager.getRepository(Proveedor).findOneBy({ id });
    if (!proveedor) throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    return proveedor;
  }

  private validarVencimiento(vencimiento: Date | string, ingreso: Date): void {
    // Se comparan días ("AAAA-MM-DD") en la hora local del servidor.
    const dia = (fecha: Date) => [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
      .map((parte) => String(parte).padStart(2, '0')).join('-');
    const vence = typeof vencimiento === 'string' ? vencimiento.slice(0, 10) : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(vence)) {
      throw new BadRequestException('La fecha de vencimiento no es válida.');
    }
    if (vence <= dia(ingreso)) {
      throw new BadRequestException('La fecha de vencimiento debe ser posterior a la fecha de ingreso.');
    }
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
