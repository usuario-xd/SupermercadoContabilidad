import { BadRequestException } from '@nestjs/common';
import { normalizarOperacion } from './normalizar-operacion';

const operacion = {
  Items: [{ productoId: 1, codigo: 'P00001', nombre: 'Arroz', cantidad: 2, precio: 5 }],
  Subtotal: '10.00',
  Descuento: '1.00',
  Total: '9.00',
  Pagado: '4.00',
  Recibido: '4.00',
  TipoPago: 'Crédito',
};

describe('normalizarOperacion', () => {
  it('calculates normalized monetary totals from item snapshots', () => {
    expect(normalizarOperacion(operacion)).toMatchObject({
      Subtotal: '10.00',
      Descuento: '1.00',
      Total: '9.00',
      Pagado: '4.00',
    });
  });

  it('rejects payments greater than the calculated total', () => {
    expect(() => normalizarOperacion({ ...operacion, Pagado: '10.00' }))
      .toThrow(BadRequestException);
  });
});
