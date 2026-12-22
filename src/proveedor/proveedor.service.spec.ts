import { BadRequestException, ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { CreateProveedorDto } from './dto/create-proveedor.dto';
import type { Proveedor } from './entities/proveedor.entity';
import { ProveedorService } from './proveedor.service';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

const dto: CreateProveedorDto = {
  Nit: '6325896541',
  nombre: 'Proveedor',
  apellido: 'Prueba',
  telefono: 70000000,
  Correo: 'proveedor@example.com',
  Producto_que_provee: 'Arroz',
  estado: 'Activo',
};

function crearServicio(campoRepetido?: string, actual: object = {}) {
  const repository = {
    create: jest.fn((proveedor: object) => proveedor),
    save: jest.fn(async (proveedor: object) => proveedor),
    merge: jest.fn((proveedor: object, cambios: object) => Object.assign(proveedor, cambios)),
    findOneBy: jest.fn(async () => ({ id: 1, ...actual })),
    findOne: jest.fn(async ({ where }: { where: object }) =>
      (campoRepetido && campoRepetido in where ? { id: 8 } : null)),
  };
  return { repository, service: new ProveedorService(repository as unknown as Repository<Proveedor>) };
}

describe('ProveedorService', () => {
  it('guarda completo un NIT de 10 dígitos', async () => {
    const { service, repository } = crearServicio();
    await service.create(dto);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ Nit: '6325896541', telefono: '70000000' }),
    );
  });

  it('usa el mensaje solicitado cuando el NIT no es válido', async () => {
    const { service, repository } = crearServicio();
    await expect(service.create({ ...dto, Nit: '123.5' })).rejects.toThrow(new BadRequestException('Error de registro NIT'));
    expect(repository.findOne).not.toHaveBeenCalled();
  });

  it.each([
    ['Nit', 'el NIT ya se encuentra registrado'],
    ['telefono', 'Ya existe un proveedor con ese teléfono.'],
    ['Correo', 'Ya existe un proveedor con ese correo electrónico.'],
    ['nombre', 'Ya existe un proveedor con ese nombre y apellido.'],
  ])('rechaza %s repetido', async (campo, mensaje) => {
    const { service, repository } = crearServicio(campo);
    await expect(service.create(dto)).rejects.toThrow(new ConflictException(mensaje));
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('permite cambiar el estado aunque el teléfono antiguo tenga otro formato', async () => {
    const { service } = crearServicio(undefined, { telefono: '+591 700', Nit: '1' });
    await expect(service.update(1, { telefono: '+591 700', estado: 'Inactivo' })).resolves.toMatchObject({ estado: 'Inactivo' });
  });
});
