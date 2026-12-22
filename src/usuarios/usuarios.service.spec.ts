import { BadRequestException, ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { Sucursale } from '../sucursales/entities/sucursale.entity';
import type { Usuario } from './entities/usuario.entity';
import { UsuariosService } from './usuarios.service';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

const dto = {
  nombre: 'Usuario de prueba',
  Ci: 123 as number | string,
  Celular: 70000000 as number | string,
  email: 'USUARIO@example.com',
  Contraseña: 'secreto',
  Rol: 'Cajero',
  idSucursal: 1,
};

function crearServicio(campoRepetido?: string) {
  const usuarios = {
    create: jest.fn((usuario: object) => usuario),
    save: jest.fn(async (usuario: object) => usuario),
    findOne: jest.fn(async ({ where }: { where: object }) =>
      (campoRepetido && campoRepetido in where ? { id: 8 } : null)),
  };
  const sucursales = { findOneBy: jest.fn().mockResolvedValue({ id: 1, ubicacion: 'Central' }) };
  const service = new UsuariosService(
    usuarios as unknown as Repository<Usuario>,
    sucursales as unknown as Repository<Sucursale>,
  );
  return { service, usuarios, sucursales };
}

describe('UsuariosService', () => {
  it('guarda los datos normalizados y no devuelve la contraseña', async () => {
    const { service, usuarios } = crearServicio();
    const creado = await service.create(dto);
    expect(usuarios.create).toHaveBeenCalledWith(
      expect.objectContaining({ Ci: '123', Celular: '70000000', email: 'usuario@example.com' }),
    );
    expect(creado).not.toHaveProperty('Contraseña');
  });

  it.each([
    ['CI', { Ci: 123.5 }, 'El CI debe contener solo números.'],
    ['celular', { Celular: '7000-0000' }, 'El celular debe contener solo números.'],
  ])('rechaza un %s que no es numérico', async (_campo, cambio, mensaje) => {
    const { service, sucursales } = crearServicio();
    await expect(service.create({ ...dto, ...cambio })).rejects.toThrow(new BadRequestException(mensaje));
    expect(sucursales.findOneBy).not.toHaveBeenCalled();
  });

  it.each([
    ['Ci', 'El CI ya se encuentra registrado.'],
    ['Celular', 'El celular ya se encuentra registrado.'],
    ['email', 'El correo electrónico ya se encuentra registrado.'],
    ['nombre', 'El nombre ya se encuentra registrado.'],
  ])('rechaza %s repetido', async (campo, mensaje) => {
    const { service, usuarios } = crearServicio(campo);
    await expect(service.create(dto)).rejects.toThrow(new ConflictException(mensaje));
    expect(usuarios.save).not.toHaveBeenCalled();
  });
});
