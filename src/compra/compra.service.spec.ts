import { BadRequestException } from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import { Inventario } from '../inventario/entities/inventario.entity';
import { Producto } from '../producto/entities/producto.entity';
import { Proveedor } from '../proveedor/entities/proveedor.entity';
import { Compra } from './entities/compra.entity';
import { CompraService } from './compra.service';
import { CreateCompraDto } from './dto/create-compra.dto';
import { UpdateCompraDto } from './dto/update-compra.dto';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

type ManagerMock = { getRepository: jest.Mock };

function crearServicio(idProveedorDelProducto: number) {
  const proveedorRepository = {
    findOneBy: jest.fn().mockResolvedValue({ id: 1 }),
  };
  const productoRepository = {
    find: jest.fn().mockResolvedValue([
      { id: 1, nombre: 'Arroz', Proveedor: { id: idProveedorDelProducto } },
    ]),
  };
  const compraRepository = {
    create: jest.fn((compra: object) => compra),
    save: jest.fn(async (compra: object) => compra),
    findOne: jest.fn(),
  };
  const inventarioRepository = {
    findOne: jest.fn().mockResolvedValue({ stock: 0 }),
    save: jest.fn(async (inventario: object) => inventario),
  };
  const manager: ManagerMock = { getRepository: jest.fn() };
  manager.getRepository.mockImplementation((entity: unknown) => {
    if (entity === Proveedor) return proveedorRepository;
    if (entity === Producto) return productoRepository;
    if (entity === Compra) return compraRepository;
    if (entity === Inventario) return inventarioRepository;
    throw new Error('Repositorio inesperado en la prueba.');
  });
  const dataSource = {
    transaction: jest.fn((run: (transactionManager: ManagerMock) => Promise<unknown>) => run(manager)),
  };
  const service = new CompraService(
    compraRepository as unknown as Repository<Compra>,
    dataSource as unknown as DataSource,
  );
  return { service, compraRepository };
}

const compraDto = (fecha: Date): CreateCompraDto => ({
  Fecha: fecha,
  Subtotal: '2.00',
  Descuento: '0.00',
  Total: '2.00',
  Pagado: '2.00',
  Recibido: '2.00',
  TipoPago: 'Contado',
  Estado: 'Completado',
  Sucursal: 'Central',
  Vendedor: 'Prueba',
  Observaciones: '',
  idProveedor: 1,
  Items: [{ productoId: 1, codigo: 'A1', nombre: 'Arroz', cantidad: 2, precio: 1 }],
});

describe('CompraService', () => {
  it('rejects products not supplied by the selected provider', async () => {
    const { service, compraRepository } = crearServicio(2);

    await expect(service.create(compraDto(new Date('2000-01-01T00:00:00.000Z'))))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(compraRepository.create).not.toHaveBeenCalled();
  });

  it('sets the purchase date to the time it is registered', async () => {
    const { service, compraRepository } = crearServicio(1);
    const inicio = Date.now();

    await service.create(compraDto(new Date('2000-01-01T00:00:00.000Z')));

    const compraGuardada = compraRepository.create.mock.calls[0][0] as Compra;
    expect(compraGuardada.Fecha).toBeInstanceOf(Date);
    expect(compraGuardada.Fecha.getTime()).toBeGreaterThanOrEqual(inicio);
  });

  it('does not let updates change the purchase date', async () => {
    const compraActual: Partial<Compra> = {
      id: 1,
      Fecha: new Date('2026-01-01T12:00:00.000Z'),
      Estado: 'Completado',
      Pagado: '2.00',
      Total: '2.00',
      Items: [],
    };
    const repository = {
      findOne: jest.fn().mockResolvedValue(compraActual),
      save: jest.fn(async (compra: object) => compra),
    };
    const manager: ManagerMock = { getRepository: jest.fn().mockReturnValue(repository) };
    const dataSource = {
      transaction: jest.fn((run: (transactionManager: ManagerMock) => Promise<unknown>) => run(manager)),
    };
    const service = new CompraService(
      repository as unknown as Repository<Compra>,
      dataSource as unknown as DataSource,
    );
    const fechaOriginal = compraActual.Fecha;
    const dto = Object.assign(new UpdateCompraDto(), {
      Fecha: new Date('2000-01-01T00:00:00.000Z'),
    });

    await service.update(1, dto);

    expect(compraActual.Fecha).toBe(fechaOriginal);
  });
});
