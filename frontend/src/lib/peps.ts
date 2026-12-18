import type { Movimiento } from '../data/types';

interface Lote { cantidad: number; costo: number }

/** PEPS: cada salida consume primero los lotes más antiguos. */
export function calcularPeps(movimientos: Movimiento[]) {
  const lotes: Lote[] = [];
  return movimientos.map((m) => {
    let salida: Lote[] = [];
    if (m.entrada) lotes.push({ ...m.entrada });
    let resta = m.salida ?? 0;
    while (resta > 0 && lotes.length) {
      const usa = Math.min(resta, lotes[0].cantidad);
      salida.push({ cantidad: usa, costo: lotes[0].costo });
      lotes[0].cantidad -= usa;
      resta -= usa;
      if (!lotes[0].cantidad) lotes.shift();
    }
    return { ...m, salidas: salida, saldo: lotes.map((l) => ({ ...l })) };
  });
}
