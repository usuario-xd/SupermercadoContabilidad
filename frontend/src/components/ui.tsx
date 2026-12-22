import { useEffect, useState, type ReactNode } from 'react';
import { TriangleAlert, X } from 'lucide-react';

export function PageHeader({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children?: ReactNode }) {
  return (
    <div className="page-header">
      <div><h1>{titulo}</h1><p className="muted">{subtitulo}</p></div>
      <div className="row no-print">{children}</div>
    </div>
  );
}

export function Stat({ label, valor, nota, tono = '' }: { label: string; valor: ReactNode; nota?: string; tono?: string }) {
  return (
    <div className="card stat">
      <span className="label">{label}</span>
      <strong className={tono}>{valor}</strong>
      {nota && <small className="muted">{nota}</small>}
    </div>
  );
}

const TONOS: Record<string, string> = { Completado: 'ok', Activo: 'ok', Pagado: 'ok', Pendiente: 'warn', Vencido: 'bad', Anulado: 'bad', Inactivo: 'bad' };
export const Badge = ({ children, tono }: { children: string; tono?: string }) => <span className={`badge ${tono ?? TONOS[children] ?? 'info'}`}>{children}</span>;

export function Field({ label, aviso, children }: { label: string; aviso?: string; children: ReactNode }) {
  return <label className={aviso ? 'field invalid' : 'field'}><span>{label}</span>{children}{aviso && <small className="bad" role="alert">{aviso}</small>}</label>;
}

/** Advierte de registros ya guardados que comparten datos que deberían ser únicos. */
export function AvisoRepetidos({ repetidos }: { repetidos: string[] }) {
  if (!repetidos.length) return null;
  return (
    <details className="card notice no-print">
      <summary><TriangleAlert size={16} /> Hay datos repetidos en registros ya guardados ({repetidos.length}). Ver cuáles</summary>
      <ul>{repetidos.map((r) => <li key={r}>{r}</li>)}</ul>
    </details>
  );
}

export interface Column<T> { titulo: string; celda: (fila: T) => ReactNode; num?: boolean }

export function Table<T>({ columnas, filas, porPagina = 10, vacio = 'No hay resultados.' }: { columnas: Column<T>[]; filas: T[]; porPagina?: number; vacio?: string }) {
  const [pagina, setPagina] = useState(1);
  const total = Math.max(1, Math.ceil(filas.length / porPagina));
  useEffect(() => setPagina(1), [filas.length]);
  const actual = Math.min(pagina, total);
  const visibles = filas.slice((actual - 1) * porPagina, actual * porPagina);
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead><tr>{columnas.map((c) => <th key={c.titulo} className={c.num ? 'num' : ''}>{c.titulo}</th>)}</tr></thead>
          <tbody>
            {visibles.map((f, i) => <tr key={i}>{columnas.map((c) => <td key={c.titulo} className={c.num ? 'num' : ''}>{c.celda(f)}</td>)}</tr>)}
            {!filas.length && <tr><td colSpan={columnas.length} className="empty">{vacio}</td></tr>}
          </tbody>
        </table>
      </div>
      {total > 1 && (
        <div className="pager no-print">
          <span className="muted">{filas.length} registros</span>
          <button className="btn small" disabled={actual === 1} onClick={() => setPagina(actual - 1)}>Anterior</button>
          <span>{actual} / {total}</span>
          <button className="btn small" disabled={actual === total} onClick={() => setPagina(actual + 1)}>Siguiente</button>
        </div>
      )}
    </>
  );
}

export function Modal({ titulo, onClose, children }: { titulo: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal card" role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="row between"><h2>{titulo}</h2><button className="icon" onClick={onClose} aria-label="Cerrar"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}

export function IconButton({ label, tono = '', onClick, children }: { label: string; tono?: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" className={`icon ${tono}`} title={label} aria-label={label} onClick={onClick}>{children}</button>;
}
