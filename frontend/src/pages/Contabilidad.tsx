import { Fragment, useEffect, useState } from 'react';
import { Download, Plus, Printer, Trash2 } from 'lucide-react';
import { Field, IconButton, Modal, PageHeader, Stat, Table } from '../components/ui';
import { useAuth } from '../auth/AuthContext';
import { useStore } from '../data/store';
import type { Asiento, Linea } from '../data/types';
import { ahora, bs, enRango, exportarCsv, fecha, num } from '../lib/format';
import { calcularPeps } from '../lib/peps';

const TIPOS = ['Apertura', 'Compra', 'Venta', 'Ajuste'];
const suma = (l: Linea[], k: 'debe' | 'haber') => Math.round(l.reduce((a, x) => a + x[k], 0) * 100) / 100;
const useNombre = () => {
  const { cuentas } = useStore();
  return (codigo: string) => cuentas.find((c) => c.codigo === codigo)?.nombre ?? codigo;
};

function Rango({ desde, hasta, set }: { desde: string; hasta: string; set: (d: string, h: string) => void }) {
  return <>
    <Field label="Desde"><input type="date" value={desde} onChange={(e) => set(e.target.value, hasta)} /></Field>
    <Field label="Hasta"><input type="date" value={hasta} onChange={(e) => set(desde, e.target.value)} /></Field>
  </>;
}

export function Comprobantes() {
  const s = useStore();
  const { usuario } = useAuth();
  const nombre = useNombre();
  const [ver, setVer] = useState<Asiento | null>(null);
  const [nuevo, setNuevo] = useState<Asiento | null>(null);
  const [errorGuardar, setErrorGuardar] = useState('');
  const [guardando, setGuardando] = useState(false);
  const filas = s.enSucursal(s.asientos).slice().reverse();
  // Solo las cuentas de detalle (sin subcuentas) pueden recibir movimientos.
  const imputables = s.cuentas.filter((c) => !s.cuentas.some((h) => h.codigo.startsWith(`${c.codigo}.`)));
  const vacia = (): Linea => ({ codigo: '', debe: 0, haber: 0 });
  const debe = nuevo ? suma(nuevo.lineas, 'debe') : 0;
  const haber = nuevo ? suma(nuevo.lineas, 'haber') : 0;
  const valido = !!nuevo && !!nuevo.glosa.trim() && debe > 0 && debe === haber && nuevo.lineas.every((l) => l.codigo && (l.debe > 0) !== (l.haber > 0));
  const linea = (i: number, c: Partial<Linea>) => setNuevo({ ...nuevo!, lineas: nuevo!.lineas.map((l, j) => (j === i ? { ...l, ...c } : l)) });

  return (
    <>
      <PageHeader titulo="Comprobantes" subtitulo="Asientos contables registrados">
        <button className="btn primary" onClick={() => setNuevo({ id: Math.max(0, ...s.asientos.map((a) => a.id)) + 1, fecha: ahora().slice(0, 10), glosa: '', tipo: 'Ajuste', sucursal: s.sucursal === 'Todas' ? s.sucursales[0] ?? (usuario?.sucursal !== 'Sin asignar' ? usuario?.sucursal ?? '' : '') : s.sucursal, lineas: [vacia(), vacia()] })}><Plus size={16} /> Nuevo comprobante</button>
      </PageHeader>
      <div className="card"><Table<Asiento> filas={filas} columnas={[
        { titulo: 'N.º', celda: (a) => num(a.id) }, { titulo: 'Fecha', celda: (a) => fecha(a.fecha) }, { titulo: 'Glosa', celda: (a) => a.glosa },
        { titulo: 'Tipo', celda: (a) => a.tipo }, { titulo: 'Sucursal', celda: (a) => a.sucursal },
        { titulo: 'Importe', num: true, celda: (a) => bs(suma(a.lineas, 'debe')) },
        { titulo: 'Acciones', celda: (a) => <button className="btn small" onClick={() => setVer(a)}>Ver</button> },
      ]} /></div>

      {ver && (
        <Modal titulo={`Comprobante ${num(ver.id)}`} onClose={() => setVer(null)}>
          <p>{fecha(ver.fecha)} · {ver.glosa}</p>
          <Table<Linea> filas={ver.lineas} porPagina={100} columnas={[
            { titulo: 'Cuenta', celda: (l) => `${l.codigo} ${nombre(l.codigo)}` },
            { titulo: 'Debe', num: true, celda: (l) => (l.debe ? bs(l.debe) : '—') },
            { titulo: 'Haber', num: true, celda: (l) => (l.haber ? bs(l.haber) : '—') },
          ]} />
        </Modal>
      )}
      {nuevo && (
        <Modal titulo="Nuevo comprobante" onClose={() => setNuevo(null)}>
          <div className="form-grid">
            <Field label="Fecha"><input type="date" value={nuevo.fecha} onChange={(e) => setNuevo({ ...nuevo, fecha: e.target.value })} /></Field>
            <Field label="Tipo"><select value={nuevo.tipo} onChange={(e) => setNuevo({ ...nuevo, tipo: e.target.value })}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
          <Field label="Glosa"><input value={nuevo.glosa} onChange={(e) => setNuevo({ ...nuevo, glosa: e.target.value })} /></Field>
          {nuevo.lineas.map((l, i) => (
            <div className="row tight" key={i} style={{ marginTop: 8 }}>
              <select aria-label="Cuenta" style={{ flex: 1 }} value={l.codigo} onChange={(e) => linea(i, { codigo: e.target.value })}>
                <option value="">Cuenta…</option>{imputables.map((c) => <option key={c.id} value={c.codigo}>{c.codigo} {c.nombre}</option>)}
              </select>
              {(['debe', 'haber'] as const).map((k) => <input key={k} aria-label={k} placeholder={k === 'debe' ? 'Debe' : 'Haber'} type="number" min="0" step="0.01" style={{ width: 95 }} value={l[k] || ''} onChange={(e) => linea(i, { [k]: Math.max(0, Number(e.target.value)) })} />)}
              <IconButton label="Quitar línea" tono="bad" onClick={() => nuevo.lineas.length > 2 && setNuevo({ ...nuevo, lineas: nuevo.lineas.filter((_, j) => j !== i) })}><Trash2 size={16} /></IconButton>
            </div>
          ))}
          <div className="row between" style={{ marginTop: 10 }}>
            <button className="btn small" onClick={() => setNuevo({ ...nuevo, lineas: [...nuevo.lineas, vacia()] })}>+ Línea</button>
            <span className={debe === haber && debe > 0 ? 'ok' : 'bad'}>Debe {bs(debe)} · Haber {bs(haber)}</span>
          </div>
          {errorGuardar && <p className="bad" role="alert">{errorGuardar}</p>}
          <div className="row end">
            <button className="btn" onClick={() => setNuevo(null)}>Cancelar</button>
            <button className="btn primary" disabled={!valido || guardando} onClick={async () => {
              setGuardando(true);
              setErrorGuardar('');
              try {
                await s.crearAsiento(nuevo);
                setNuevo(null);
              } catch (e) {
                setErrorGuardar(e instanceof Error ? e.message : 'No se pudo guardar el comprobante.');
              } finally {
                setGuardando(false);
              }
            }}>{guardando ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </Modal>
      )}
    </>
  );
}

export function LibroDiario() {
  const s = useStore();
  const nombre = useNombre();
  const [[desde, hasta], setRango] = useState(['', '']);
  const [tipo, setTipo] = useState('');
  const asientos = s.enSucursal(s.asientos).filter((a) => enRango(a.fecha, desde, hasta) && (!tipo || a.tipo === tipo)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const lineas = asientos.flatMap((a) => a.lineas);
  const exportar = () => exportarCsv('libro-diario', [['Asiento', 'Fecha', 'Glosa', 'Código', 'Cuenta', 'Debe', 'Haber', 'Sucursal'],
    ...asientos.flatMap((a) => a.lineas.map((l) => [a.id, fecha(a.fecha), a.glosa, l.codigo, nombre(l.codigo), l.debe.toFixed(2), l.haber.toFixed(2), a.sucursal]))]);
  return (
    <>
      <PageHeader titulo="Libro diario" subtitulo="Registro cronológico de las operaciones contables">
        <button className="btn primary" onClick={() => window.print()}><Printer size={16} /> Imprimir</button>
        <button className="btn" onClick={exportar}><Download size={16} /> Exportar CSV (Excel)</button>
      </PageHeader>
      <div className="card filters">
        <Rango desde={desde} hasta={hasta} set={(d, h) => setRango([d, h])} />
        <Field label="Tipo de operación"><select value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="">Todos</option>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <button className="btn" onClick={() => { setRango(['', '']); setTipo(''); }}>Limpiar</button>
      </div>
      <div className="stats">
        <Stat label="Total asientos" valor={asientos.length} />
        <Stat label="Total debe" valor={bs(suma(lineas, 'debe'))} tono="info" />
        <Stat label="Total haber" valor={bs(suma(lineas, 'haber'))} tono="ok" />
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Código</th><th>Nombre de cuenta</th><th className="num">Debe</th><th className="num">Haber</th></tr></thead>
          <tbody>
            {asientos.map((a) => (
              <Fragment key={a.id}>
                <tr className="group"><td colSpan={4}>Asiento {a.id} · {fecha(a.fecha)} · {a.glosa} · {a.sucursal}</td></tr>
                {a.lineas.map((l, i) => <tr key={i}><td>{l.codigo}</td><td style={{ paddingLeft: l.haber ? 40 : 10 }}>{nombre(l.codigo)}</td><td className="num">{l.debe ? bs(l.debe) : '—'}</td><td className="num">{l.haber ? bs(l.haber) : '—'}</td></tr>)}
              </Fragment>
            ))}
            {!asientos.length && <tr><td colSpan={4} className="empty">No hay asientos en ese filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function LibroMayor() {
  const s = useStore();
  const nombre = useNombre();
  const [cuenta, setCuenta] = useState('');
  const [[desde, hasta], setRango] = useState(['', '']);
  const asientos = s.enSucursal(s.asientos).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const usadas = [...new Set(asientos.flatMap((a) => a.lineas.map((l) => l.codigo)))].sort();
  return (
    <>
      <PageHeader titulo="Libro mayor" subtitulo="Movimientos de las cuentas contables">
        <button className="btn primary" onClick={() => window.print()}><Printer size={16} /> Exportar PDF</button>
      </PageHeader>
      <div className="card filters">
        <Field label="Cuenta contable"><select value={cuenta} onChange={(e) => setCuenta(e.target.value)}><option value="">Todas</option>{usadas.map((c) => <option key={c} value={c}>{c} {nombre(c)}</option>)}</select></Field>
        <Rango desde={desde} hasta={hasta} set={(d, h) => setRango([d, h])} />
        <button className="btn" onClick={() => { setCuenta(''); setRango(['', '']); }}>Limpiar</button>
      </div>
      {usadas.filter((c) => !cuenta || c === cuenta).map((codigo) => {
        // El saldo arrastra lo anterior a "Desde".
        const deudora = /^[15]/.test(codigo);
        let saldo = 0;
        const filas = asientos.flatMap((a) => a.lineas.filter((l) => l.codigo === codigo).map((l) => {
          saldo += deudora ? l.debe - l.haber : l.haber - l.debe;
          return { a, l, saldo };
        })).filter((f) => enRango(f.a.fecha, desde, hasta));
        if (!filas.length) return null;
        const lineas = filas.map((f) => f.l);
        return (
          <div className="card" key={codigo}>
            <h2>{codigo} · {nombre(codigo)}</h2>
            <Table filas={filas} porPagina={1000} columnas={[
              { titulo: 'Fecha', celda: (f) => fecha(f.a.fecha) }, { titulo: 'Concepto', celda: (f) => f.a.glosa },
              { titulo: 'Debe', num: true, celda: (f) => (f.l.debe ? bs(f.l.debe) : '—') },
              { titulo: 'Haber', num: true, celda: (f) => (f.l.haber ? bs(f.l.haber) : '—') },
              { titulo: 'Saldo', num: true, celda: (f) => bs(f.saldo) },
            ]} />
            <p className="row end"><b>Total debe: {bs(suma(lineas, 'debe'))} · Total haber: {bs(suma(lineas, 'haber'))} · Saldo final: {bs(filas.at(-1)!.saldo)}</b></p>
          </div>
        );
      })}
    </>
  );
}

export function Kardex() {
  const s = useStore();
  const [productoId, setProductoId] = useState<number | ''>('');
  useEffect(() => {
    if (productoId === '' && s.productos.length) setProductoId(s.productos[0].id);
  }, [productoId, s.productos]);
  const producto = s.productos.find((item) => item.id === productoId);
  const movimientosOperacion = [
    ...s.compras.filter((item) => item.estado !== 'Anulado').flatMap((compra) =>
      compra.items.filter((item) => item.productoId === productoId).map((item) => ({
        fecha: compra.fecha,
        concepto: `Compra ${num(compra.id)}`,
        entrada: { cantidad: item.cantidad, costo: item.precio },
      }))),
    ...s.ventas.filter((item) => item.estado !== 'Anulado').flatMap((venta) =>
      venta.items.filter((item) => item.productoId === productoId).map((item) => ({
        fecha: venta.fecha,
        concepto: `Venta ${num(venta.id)}`,
        salida: item.cantidad,
      }))),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const entradas = s.compras.filter((item) => item.estado !== 'Anulado')
    .flatMap((compra) => compra.items.filter((item) => item.productoId === productoId))
    .reduce((sum, item) => sum + item.cantidad, 0);
  const salidas = s.ventas.filter((item) => item.estado !== 'Anulado')
    .flatMap((venta) => venta.items.filter((item) => item.productoId === productoId))
    .reduce((sum, item) => sum + item.cantidad, 0);
  const stockInicial = producto ? Math.max(0, producto.stock - entradas + salidas) : 0;
  const primeraFecha = movimientosOperacion[0]?.fecha;
  const fechaApertura = producto?.fechaIngreso
    ? producto.fechaIngreso.slice(0, 10)
    : primeraFecha
      ? (() => {
      const date = new Date(primeraFecha);
      date.setDate(date.getDate() - 1);
      return date.toISOString().slice(0, 10);
    })()
    : ahora().slice(0, 10);
  const movimientos = [
    ...(stockInicial > 0 && producto ? [{
      fecha: fechaApertura,
      concepto: 'Stock inicial reconstruido',
      entrada: { cantidad: stockInicial, costo: producto.costo ?? 0 },
    }] : []),
    ...movimientosOperacion,
  ].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const filas = calcularPeps(movimientos);
  const saldo = filas.at(-1)?.saldo ?? [];
  const stockCalculado = saldo.reduce((sum, lote) => sum + lote.cantidad, 0);
  const lotes = (l: { cantidad: number; costo: number }[], campo: 'cantidad' | 'costo' | 'total') =>
    l.length ? l.map((x, i) => <div key={i}>{campo === 'cantidad' ? x.cantidad : bs(campo === 'costo' ? x.costo : x.cantidad * x.costo)}</div>) : '—';
  return (
    <>
      <PageHeader titulo="Kardex de productos" subtitulo="Movimientos de compras y ventas, calculados por método PEPS">
        <button className="btn primary" onClick={() => window.print()}><Printer size={16} /> Imprimir</button>
      </PageHeader>
      <div className="card filters">
        <Field label="Producto">
          <select value={productoId} onChange={(event) => setProductoId(Number(event.target.value) || '')}>
            <option value="">Selecciona un producto</option>
            {s.productos.map((item) => <option key={item.id} value={item.id}>{item.codigo} · {item.nombre}</option>)}
          </select>
        </Field>
      </div>
      {producto && stockCalculado !== producto.stock && (
        <p className="bad" role="status">El Kardex reconstruido difiere del stock actual por {producto.stock - stockCalculado} unidades. Revisa los ajustes manuales de inventario.</p>
      )}
      <div className="stats">
        <Stat label="Producto" valor={producto?.nombre ?? 'Sin productos'} nota={producto?.categoria ? `Categoría: ${producto.categoria}` : ''} />
        <Stat label="Stock en kardex" valor={stockCalculado} nota={`Stock actual: ${producto?.stock ?? 0} unidades`} />
        <Stat label="Valor del saldo" valor={bs(saldo.reduce((a, l) => a + l.cantidad * l.costo, 0))} />
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th colSpan={2}>PEPS</th><th colSpan={3} className="ok">Entradas</th><th colSpan={3} className="bad">Salidas</th><th colSpan={3} className="info">Saldo</th></tr>
            <tr><th>Fecha</th><th>Concepto</th>{[1, 2, 3].map((n) => <Fragment key={n}><th className="num">Cant.</th><th className="num">C. unit.</th><th className="num">Total</th></Fragment>)}</tr>
          </thead>
          <tbody>
            {filas.map((f, i) => {
              const entrada = f.entrada ? [f.entrada] : [];
              return (
                <tr key={i}>
                  <td>{fecha(f.fecha)}</td><td>{f.concepto}</td>
                  {[entrada, f.salidas, f.saldo].map((g, j) => <Fragment key={j}><td className="num">{lotes(g, 'cantidad')}</td><td className="num">{lotes(g, 'costo')}</td><td className="num">{lotes(g, 'total')}</td></Fragment>)}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!filas.length && <p className="empty">No hay movimientos para este producto.</p>}
      </div>
    </>
  );
}
