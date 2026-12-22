import { useState, type FormEvent, type ReactNode } from 'react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { coincide } from '../lib/format';
import { buscarRepetidos, repetidosGuardados, type Avisos, type Regla } from '../lib/duplicados';
import { AvisoRepetidos, Field, IconButton, Modal, PageHeader, Table, type Column } from './ui';

export interface Campo<T> { key: keyof T & string; label: string; type?: 'text' | 'number' | 'email' | 'date'; opciones?: (string | { valor: number | string; texto: string })[]; opcional?: boolean; soloLectura?: boolean; soloDigitos?: boolean }

interface Props<T> {
  titulo: string; subtitulo: string; singular: string;
  datos: T[]; setDatos: (d: T[]) => void;
  columnas: Column<T>[]; campos: Campo<T>[]; nuevo: Omit<T, 'id'>;
  buscarEn: (f: T) => string;
  filtro?: { label: string; key: keyof T & string; opciones: string[] };
  permitirVer?: boolean;
  permitirCrear?: boolean;
  permitirEditar?: boolean;
  permitirEliminar?: boolean;
  accionesExtra?: (fila: T) => ReactNode;
  /** Datos que no pueden repetirse entre registros. */
  unicos?: Regla<T>[];
  describir?: (f: T) => string;
  /** Otras validaciones: devuelve la advertencia de cada campo con problemas. */
  validar?: (f: T) => Avisos<T>;
  /** Trae los datos actuales del servidor para comprobar repetidos justo antes de guardar. */
  recargar?: () => Promise<T[]>;
  persistencia?: {
    crear: (valor: Omit<T, 'id'>) => Promise<T>;
    actualizar: (valor: T) => Promise<T>;
    eliminar: (id: number) => Promise<void>;
  };
}

export function Crud<T extends { id: number }>({ titulo, subtitulo, singular, datos, setDatos, columnas, campos, nuevo, buscarEn, filtro, permitirVer = true, permitirCrear = true, permitirEditar = true, permitirEliminar = true, accionesExtra, unicos = [], describir = buscarEn, validar, recargar, persistencia }: Props<T>) {
  const [q, setQ] = useState('');
  const [opcion, setOpcion] = useState('');
  const [form, setForm] = useState<{ modo: 'ver' | 'editar' | 'borrar'; valor: T } | null>(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const filas = datos.filter((d) => coincide(buscarEn(d), q) && (!opcion || String(d[filtro!.key]) === opcion));
  const revisar = (v: T, existentes: T[]): Avisos<T> => ({ ...validar?.(v), ...buscarRepetidos(v, existentes, unicos, describir) });
  const avisos: Avisos<T> = form?.modo === 'editar' ? revisar(form.valor, datos) : {};
  const hayAvisos = Object.keys(avisos).length > 0;
  const cerrar = () => { setForm(null); setError(''); };

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    const v = form!.valor;
    if (hayAvisos) return;
    setGuardando(true);
    setError('');
    try {
      let actuales = datos;
      if (recargar) {
        actuales = await recargar();
        setDatos(actuales);
        if (Object.keys(revisar(v, actuales)).length) return; // la advertencia aparece en el campo
      }
      let guardado: T;
      if (persistencia) {
        if (v.id) {
          guardado = await persistencia.actualizar(v);
        } else {
          const { id: _id, ...valores } = v;
          guardado = await persistencia.crear(valores as Omit<T, 'id'>);
        }
      } else {
        guardado = v.id
          ? v
          : { ...v, id: Math.max(0, ...actuales.map((d) => d.id)) + 1 };
      }
      setDatos(v.id ? actuales.map((d) => (d.id === v.id ? guardado : d)) : [guardado, ...actuales]);
      cerrar();
    } catch (e) {
      setError(e instanceof Error ? e.message : `No se pudo guardar ${singular}.`);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    if (!form) return;
    setGuardando(true);
    setError('');
    try {
      if (persistencia) await persistencia.eliminar(form.valor.id);
      setDatos(datos.filter((d) => d.id !== form.valor.id));
      cerrar();
    } catch (e) {
      setError(e instanceof Error ? e.message : `No se pudo eliminar ${singular}.`);
    } finally {
      setGuardando(false);
    }
  };

  const acciones: Column<T> = {
    titulo: 'Acciones',
    celda: (f) => (
      <div className="row tight">
        {permitirVer && <IconButton label="Ver" tono="info" onClick={() => setForm({ modo: 'ver', valor: f })}><Eye size={16} /></IconButton>}
        {permitirEditar && <IconButton label="Editar" tono="warn" onClick={() => setForm({ modo: 'editar', valor: f })}><Pencil size={16} /></IconButton>}
        {permitirEliminar && <IconButton label="Eliminar" tono="bad" onClick={() => setForm({ modo: 'borrar', valor: f })}><Trash2 size={16} /></IconButton>}
        {accionesExtra?.(f)}
      </div>
    ),
  };
  const columnasTabla = permitirVer || permitirEditar || permitirEliminar || accionesExtra
    ? [...columnas, acciones]
    : columnas;

  return (
    <>
      <PageHeader titulo={titulo} subtitulo={subtitulo}>
        {permitirCrear && <button className="btn primary" onClick={() => setForm({ modo: 'editar', valor: { ...nuevo, id: 0 } as T })}><Plus size={16} /> Agregar {singular}</button>}
      </PageHeader>
      <AvisoRepetidos repetidos={repetidosGuardados(datos, unicos, describir)} />
      <div className="card filters">
        <Field label="Buscar"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Buscar ${singular}…`} /></Field>
        {filtro && (
          <Field label={filtro.label}>
            <select value={opcion} onChange={(e) => setOpcion(e.target.value)}>
              <option value="">Todos</option>
              {filtro.opciones.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
        )}
        <button className="btn" onClick={() => { setQ(''); setOpcion(''); }}>Limpiar</button>
      </div>
      <div className="card"><Table columnas={columnasTabla} filas={filas} /></div>

      {form?.modo === 'borrar' && (
        <Modal titulo={`Eliminar ${singular}`} onClose={cerrar}>
          <p>¿Seguro que quieres eliminar <b>{buscarEn(form.valor)}</b>? No se puede deshacer.</p>
          <div className="row end">
            <button className="btn" onClick={cerrar}>Cancelar</button>
            {error && <p className="bad" role="alert">{error}</p>}
            <button className="btn danger" disabled={guardando} onClick={() => void eliminar()}>{guardando ? 'Eliminando…' : 'Eliminar'}</button>
          </div>
        </Modal>
      )}
      {form && form.modo !== 'borrar' && (
        <Modal titulo={form.modo === 'ver' ? `Detalle de ${singular}` : form.valor.id ? `Editar ${singular}` : `Agregar ${singular}`} onClose={cerrar}>
          <form onSubmit={guardar}>
            <div className="form-grid">
              {campos.map((c) => {
                const set = (v: string) => setForm({ ...form, valor: { ...form.valor, [c.key]: c.type === 'number' ? Number(v) : v } });
                const actual = form.valor[c.key];
                const comun = { value: c.opciones && !actual ? '' : String(actual ?? ''), disabled: form.modo === 'ver', required: !c.opcional };
                return (
                  <Field key={c.key} label={c.label} aviso={avisos[c.key]}>
                    {c.opciones
                      ? <select {...comun} onChange={(e) => set(e.target.value)}>{c.opciones.map((o) => typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.valor} value={o.valor}>{o.texto}</option>)}</select>
                      : <input {...comun} readOnly={c.soloLectura} inputMode={c.soloDigitos ? 'numeric' : undefined} type={c.type ?? 'text'} min={c.type === 'number' ? 0 : undefined} step={c.type === 'number' ? 'any' : undefined} onChange={(e) => set(c.soloDigitos ? e.target.value.replace(/\D/g, '') : e.target.value)} />}
                  </Field>
                );
              })}
            </div>
            {error && <p className="bad" role="alert">{error}</p>}
            {hayAvisos && <p className="bad">Corrige los campos marcados para poder guardar.</p>}
            <div className="row end">
              <button type="button" className="btn" onClick={cerrar}>{form.modo === 'ver' ? 'Cerrar' : 'Cancelar'}</button>
              {form.modo === 'editar' && <button className="btn primary" disabled={guardando || hayAvisos}>{guardando ? 'Guardando…' : 'Guardar'}</button>}
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
