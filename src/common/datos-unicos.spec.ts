import { BadRequestException, ConflictException } from '@nestjs/common';
import { Not, QueryFailedError, Repository } from 'typeorm';
import { guardarSinDuplicar, soloNumeros, textoObligatorio, validarUnicos } from './datos-unicos';

type Fila = { id: number; Ci: string };
const repositorio = (resultado: Fila | null) => {
  const findOne = jest.fn().mockResolvedValue(resultado);
  return { findOne, repository: { findOne } as unknown as Repository<Fila> };
};

describe('datos únicos', () => {
  it('rechaza un dato que ya usa otro registro', async () => {
    const { repository } = repositorio({ id: 1, Ci: '1' });
    await expect(validarUnicos(repository, [{ where: { Ci: '1' }, mensaje: 'repetido' }]))
      .rejects.toThrow(new ConflictException('repetido'));
  });

  it('al editar no se compara con el propio registro', async () => {
    const { repository, findOne } = repositorio(null);
    await validarUnicos(repository, [{ where: { Ci: '1' }, mensaje: 'repetido' }], 7);
    expect(findOne).toHaveBeenCalledWith({ where: { Ci: '1', id: Not(7) } });
  });

  it('traduce el error del índice único y deja pasar los demás', async () => {
    const duplicado = new QueryFailedError('INSERT', [], Object.assign(
      new Error("Duplicate entry '1' for key 'clientes.UQ_ci'"), { code: 'ER_DUP_ENTRY' },
    ));
    await expect(guardarSinDuplicar(() => Promise.reject(duplicado), { UQ_ci: 'carnet repetido' }))
      .rejects.toThrow(new ConflictException('carnet repetido'));
    const otro = new Error('sin conexión');
    await expect(guardarSinDuplicar(() => Promise.reject(otro), {})).rejects.toBe(otro);
  });

  it('conserva números que no caben en un int', () => {
    expect(soloNumeros(6325896541, 'x')).toBe('6325896541');
    expect(soloNumeros(' 123 ', 'x')).toBe('123');
  });

  it.each(['', '12a', '1.5', '-3', '0', null, undefined, {}])('rechaza %p como número', (valor) => {
    expect(() => soloNumeros(valor, 'x')).toThrow(BadRequestException);
  });

  it('exige texto y quita los espacios de más', () => {
    expect(textoObligatorio('  Ana   María ', 'x')).toBe('Ana María');
    expect(() => textoObligatorio('   ', 'x')).toThrow(BadRequestException);
  });
});
