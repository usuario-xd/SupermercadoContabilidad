import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { OperacionItem } from './interfaces/operacion-item.interface';
import { Inventario } from '../inventario/entities/inventario.entity';

export async function adjustInventory(
  manager: EntityManager,
  items: OperacionItem[],
  sign: 1 | -1,
): Promise<void> {
  const quantities = new Map<number, number>();
  for (const item of items) {
    if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
      throw new BadRequestException('Las cantidades deben ser enteros positivos.');
    }
    quantities.set(item.productoId, (quantities.get(item.productoId) ?? 0) + item.cantidad);
  }

  const repository = manager.getRepository(Inventario);
  for (const [productId, quantity] of quantities) {
    const inventory = await repository.findOne({
      where: { Producto: { id: productId } },
      relations: { Producto: true },
    });
    if (!inventory) throw new NotFoundException(`No existe inventario para el producto ${productId}.`);
    const stock = inventory.stock + sign * quantity;
    if (stock < 0) throw new BadRequestException(`Stock insuficiente para el producto ${productId}.`);
    inventory.stock = stock;
    await repository.save(inventory);
  }
}
