import { BadRequestException } from '@nestjs/common';
import { OperacionItem } from './interfaces/operacion-item.interface';

const redondear = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function normalizarOperacion<T extends {
  Items: OperacionItem[];
  Subtotal: string;
  Descuento: string;
  Total: string;
  Pagado: string;
  Recibido: string;
  TipoPago: string;
}>(dto: T): T {
  if (!dto.Items?.length) throw new BadRequestException('La operación debe incluir productos.');
  for (const item of dto.Items) {
    if (!Number.isInteger(item.productoId) || item.productoId < 1
      || !Number.isInteger(item.cantidad) || item.cantidad < 1
      || !Number.isFinite(item.precio) || item.precio <= 0
      || !item.codigo.trim() || !item.nombre.trim()) {
      throw new BadRequestException('Cada producto debe tener identificación, descripción, cantidad y precio válidos.');
    }
  }

  const subtotal = redondear(dto.Items.reduce((sum, item) => sum + item.cantidad * item.precio, 0));
  const descuento = Number(dto.Descuento);
  const pagado = Number(dto.Pagado);
  const recibido = Number(dto.Recibido);
  if (!['Contado', 'QR', 'Crédito'].includes(dto.TipoPago)) {
    throw new BadRequestException('El tipo de pago no es válido.');
  }
  if (!Number.isFinite(descuento) || descuento < 0 || descuento > subtotal) {
    throw new BadRequestException('El descuento debe estar entre cero y el subtotal.');
  }
  if (!Number.isFinite(pagado) || pagado < 0 || pagado > subtotal - descuento) {
    throw new BadRequestException('El importe pagado no puede exceder el total.');
  }
  if (!Number.isFinite(recibido) || recibido < 0) {
    throw new BadRequestException('El importe recibido debe ser un número no negativo.');
  }

  const total = redondear(subtotal - descuento);
  return {
    ...dto,
    Subtotal: subtotal.toFixed(2),
    Descuento: redondear(descuento).toFixed(2),
    Total: total.toFixed(2),
    Pagado: redondear(pagado).toFixed(2),
  };
}
