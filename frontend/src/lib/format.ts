export const bs = (n: number) => `Bs ${n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fecha = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/');
export const fechaHora = (iso: string) => `${fecha(iso)} ${iso.slice(11, 16)}`;
export const ahora = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
export const num = (n: number, ancho = 5) => String(n).padStart(ancho, '0');
export const enRango = (iso: string, desde: string, hasta: string) => (!desde || iso.slice(0, 10) >= desde) && (!hasta || iso.slice(0, 10) <= hasta);
export const coincide = (texto: string, q: string) => {
  const limpiar = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return limpiar(texto).includes(limpiar(q.trim()));
};

export function exportarCsv(nombre: string, filas: (string | number)[][]) {
  const celda = (v: string | number) => {
    let s = String(v);
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}`; // evita que Excel lo ejecute como fórmula
    return `"${s.replace(/"/g, '""')}"`;
  };
  const blob = new Blob(['﻿' + filas.map((f) => f.map(celda).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${nombre}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
