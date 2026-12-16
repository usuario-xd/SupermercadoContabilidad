import { useState, type FormEvent } from 'react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { coincide } from '../lib/format';
import { Field, IconButton, Modal, PageHeader, Table, type Column } from './ui';

export interface Campo<T> { key: keyof T & string; label: string; type?: 'text' | 'number' | 'email'; opciones?: string[]; opcional?: boolean }

interface Props<T> {
  titulo: string; subtitulo: string; singular: string;
  datos: T[]; setDatos: (d: T[]) => void;
  columnas: Column<T>[]; campos: Campo<T>[]; nuevo: Omit<T, 'id'>;
  buscarEn: (f: T) => string;
  filtro?: { label: string; key: keyof T & string; opciones: string[] };
}

export function Crud<T extends { id: number }>({ titulo, subtitulo, singular, datos, setDatos, columnas, campos, nuevo, buscarEn, filtro }: Props<T>) {
  const [q, setQ] = useState('');
  const [opcion, setOpcion] = useState('');
  const [form, setForm] = useState<{ modo: 'ver' | 'editar' | 'borrar'; valor: T } | null>(null);
  const filas = datos.filter((d) => coincide(buscarEn(d), q) && (!opcion || String(d[filtro!.key]) === opcion));
  const cerrar = () => setForm(null);

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const v = form!.valor;
    setDatos(v.id ? datos.map((d) => (d.id === v.id ? v : d)) : [...datos, { ...v, id: Math.max(0, ...datos.map((d) => d.id)) + 1 }]);
    cerrar();
  };

  const acciones: Column<T> = {
    titulo: 'Acciones',
    celda: (f) => (
      <div className="row tight">
        <IconButton label="Ver" tono="info" onClick={() => setForm({ modo: 'ver', valor: f })}><Eye size={16} /></IconButton>
        <IconButton label="Editar" tono="warn" onClick={() => setForm({ modo: 'editar', valor: f })}><Pencil size={16} /></IconButton>
        <IconButton label="Eliminar" tono="bad" onClick={() => setForm({ modo: 'borrar', valor: f })}><Trash2 size={16} /></IconButton>
      </div>
    ),
  };

  return (
    <>
      <PageHeader titulo={titulo} subtitulo={subtitulo}>
        <button className="btn primary" onClick={() => setForm({ modo: 'editar', valor: { ...nuevo, id: 0 } as T })}><Plus size={16} /> Agregar {singular}</button>
      </PageHeader>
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
      <div className="card"><Table columnas={[...columnas, acciones]} filas={filas} /></div>

      {form?.modo === 'borrar' && (
        <Modal titulo={`Eliminar ${singular}`} onClose={cerrar}>
          <p>¿Seguro que quieres eliminar <b>{buscarEn(form.valor)}</b>? No se puede deshacer.</p>
          <div className="row end">
            <button className="btn" onClick={cerrar}>Cancelar</button>
            <button className="btn danger" onClick={() => { setDatos(datos.filter((d) => d.id !== form.valor.id)); cerrar(); }}>Eliminar</button>
          </div>
        </Modal>
      )}
      {form && form.modo !== 'borrar' && (
        <Modal titulo={form.modo === 'ver' ? `Detalle de ${singular}` : form.valor.id ? `Editar ${singular}` : `Agregar ${singular}`} onClose={cerrar}>
          <form onSubmit={guardar}>
            <div className="form-grid">
              {campos.map((c) => {
                const set = (v: string) => setForm({ ...form, valor: { ...form.valor, [c.key]: c.type === 'number' ? Number(v) : v } });
                const comun = { value: String(form.valor[c.key] ?? ''), disabled: form.modo === 'ver', required: !c.opcional };
                return (
                  <Field key={c.key} label={c.label}>
                    {c.opciones
                      ? <select {...comun} onChange={(e) => set(e.target.value)}>{c.opciones.map((o) => <option key={o}>{o}</option>)}</select>
                      : <input {...comun} type={c.type ?? 'text'} min={c.type === 'number' ? 0 : undefined} step={c.type === 'number' ? 'any' : undefined} onChange={(e) => set(e.target.value)} />}
                  </Field>
                );
              })}
            </div>
            <div className="row end">
              <button type="button" className="btn" onClick={cerrar}>{form.modo === 'ver' ? 'Cerrar' : 'Cancelar'}</button>
              {form.modo === 'editar' && <button className="btn primary">Guardar</button>}
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
