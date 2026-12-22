import type { DataSource, Repository } from 'typeorm';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Inventario } from '../inventario/entities/inventario.entity';
import type { CreateVentaDto } from './dto/create-venta.dto';
import type { UpdateVentaDto } from './dto/update-venta.dto';
import { Venta } from './entities/venta.entity';
import { VentaService } from './venta.service';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

const dto = (cambios: Partial<CreateVentaDto> = {}): CreateVentaDto => ({
  Fecha: new Date('2000-01-01T00:00:00.000Z'),
  Subtotal: '2.00', Descuento: '0.00', Total: '2.00', Pagado: '2.00', Recibido: '2.00',
  TipoPago: 'Contado', Estado: 'Completado', Sucursal: 'Central', Vendedor: 'Prueba', Observaciones: '',
  idCliente: 1,
  Items: [{ productoId: 1, codigo: 'A1', nombre: 'Arroz', cantidad: 2, precio: 1 }],
  ...cambios,
});

function crearServicio(actual?: Partial<Venta>) {
  const ventas = {
    create: jest.fn((venta: object) => venta),
    save: jest.fn(async (venta: object) => venta),
    findOne: jest.fn().mockResolvedValue(actual),
  };
  const manager = {
    getRepository: (entity: unknown) => {
      if (entity === Venta) return ventas;
      if (entity === Cliente) return { findOneBy: jest.fn().mockResolvedValue({ id: 1 }) };
      if (entity === Inventario) return { findOne: jest.fn().mockResolvedValue({ stock: 5 }), save: jest.fn() };
      throw new Error('Repositorio inesperado en la prueba.');
    },
  };
  const dataSource = { transaction: (run: (m: unknown) => Promise<unknown>) => run(manager) };
  const service = new VentaService(
    ventas as unknown as Repository<Venta>,
    dataSource as unknown as DataSource,
  );
  return { service, ventas };
}

describe('VentaService', () => {
  it('registra la fecha del momento, no la enviada', async () => {
    const { service, ventas } = crearServicio();
    const inicio = Date.now();
    await service.create(dto());
    const venta = ventas.create.mock.calls[0][0] as Venta;
    expect(venta.Fecha.getTime()).toBeGreaterThanOrEqual(inicio);
  });

  it('no acepta QR', async () => {
    const { service, ventas } = crearServicio();
    await expect(service.create(dto({ TipoPago: 'QR' }))).rejects.toThrow('El pago con QR ya no está disponible');
    expect(ventas.save).not.toHaveBeenCalled();
  });

  it('no deja cambiar la fecha al actualizar', async () => {
    const Fecha = new Date('2026-01-01T12:00:00.000Z');
    const actual: Partial<Venta> = { id: 1, Fecha, Estado: 'Completado', Pagado: '1.00', Total: '2.00', Items: [] };
    const { service } = crearServicio(actual);
    await service.update(1, { Pagado: '2.00', Fecha: new Date() } as UpdateVentaDto);
    expect(actual).toMatchObject({ Fecha, Pagado: '2.00' });
  });
});
