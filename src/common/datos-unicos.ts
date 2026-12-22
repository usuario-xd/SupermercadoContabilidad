import { BadRequestException, ConflictException } from '@nestjs/common';
import { FindOptionsWhere, Not, QueryFailedError, Repository } from 'typeorm';

export interface DatoUnico<T> {
  where: FindOptionsWhere<T>;
  mensaje: string;
}

/**
 * Rechaza el registro si otro ya usa alguno de los datos.
 * MySQL compara sin distinguir mayúsculas ni tildes por su intercalación.
 */
export async function validarUnicos<T extends { id: number }>(
  repository: Repository<T>,
  datos: DatoUnico<T>[],
  excluirId?: number,
): Promise<void> {
  for (const { where, mensaje } of datos) {
    const repetido = await repository.findOne({
      where: (excluirId === undefined
        ? where
        : { ...where, id: Not(excluirId) }) as FindOptionsWhere<T>,
    });
    if (repetido) throw new ConflictException(mensaje);
  }
}

/**
 * Traduce el error de un índice único a un mensaje legible. Cubre el caso de dos
 * personas que guardan el mismo dato a la vez, que la validación previa no detecta.
 */
export async function guardarSinDuplicar<R>(
  guardar: () => Promise<R>,
  mensajesPorIndice: Record<string, string>,
): Promise<R> {
  try {
    return await guardar();
  } catch (error) {
    if (
      error instanceof QueryFailedError
      && (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
    ) {
      const indice = Object.keys(mensajesPorIndice).find((nombre) => error.message.includes(nombre));
      throw new ConflictException(
        indice ? mensajesPorIndice[indice] : 'Ya existe un registro con esos datos.',
      );
    }
    throw error;
  }
}

export function textoObligatorio(valor: unknown, mensaje: string): string {
  const texto = typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
  if (!texto) throw new BadRequestException(mensaje);
  return texto;
}

/** Acepta 123 o "123" y lo devuelve como texto, que no se desborda con números largos. */
export function soloNumeros(valor: unknown, mensaje: string): string {
  const texto = typeof valor === 'number' || typeof valor === 'string' ? String(valor).trim() : '';
  if (!/^\d+$/.test(texto) || /^0+$/.test(texto)) throw new BadRequestException(mensaje);
  return texto;
}

export const normalizarCorreo = (correo?: string | null): string => correo?.trim().toLowerCase() ?? '';
