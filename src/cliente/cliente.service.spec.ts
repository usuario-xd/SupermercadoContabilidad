import { ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { ClienteService } from './cliente.service';
import type { Cliente } from './entities/cliente.entity';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

const dto = {
  Nombre: ' Ana ',
  Apellido: 'Pérez',
  Ci: ' ab-123 ',
  NumeroReferecnia: 70000000,
  Correo: ' Ana@Example.com ',
  Credito: 0,
  FechaNacimineto: new Date('2000-01-01'),
};

/** Simula una tabla donde ya existe un registro con el campo indicado. */
function crearServicio(campoRepetido?: string) {
  const repository = {
    create: jest.fn((cliente: object) => cliente),
    save: jest.fn(async (cliente: object) => cliente),
    findOne: jest.fn(async ({ where }: { where: object }) =>
      (campoRepetido && campoRepetido in where ? { id: 8 } : null)),
  };
  return { repository, service: new ClienteService(repository as unknown as Repository<Cliente>) };
}

describe('ClienteService', () => {
  it('normaliza los datos antes de guardar', async () => {
    const { service, repository } = crearServicio();
    await service.create(dto);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ Nombre: 'Ana', Ci: 'AB-123', Correo: 'ana@example.com' }),
    );
  });

  it('acepta varios clientes sin correo', async () => {
    const { service, repository } = crearServicio('Correo');
    await service.create({ ...dto, Correo: '  ' });
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ Correo: '' }));
  });

  it.each([
    ['Ci', 'Ya existe un cliente con ese carnet.'],
    ['NumeroReferecnia', 'Ya existe un cliente con ese teléfono.'],
    ['Correo', 'Ya existe un cliente con ese correo electrónico.'],
    ['Nombre', 'Ya existe un cliente con ese nombre y apellido.'],
  ])('rechaza %s repetido', async (campo, mensaje) => {
    const { service, repository } = crearServicio(campo);
    await expect(service.create(dto)).rejects.toThrow(new ConflictException(mensaje));
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('rechaza un teléfono que no cabe en la columna', async () => {
    const { service } = crearServicio();
    await expect(service.create({ ...dto, NumeroReferecnia: 59170000000 })).rejects.toThrow('El teléfono no es válido');
  });
});
