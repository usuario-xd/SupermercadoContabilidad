import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Ban, Eye, Plus, Printer, Trash2, UserPlus } from 'lucide-react';
import { Badge, Field, IconButton, Modal, PageHeader, Table } from '../components/ui';
import { useAuth } from '../auth/AuthContext';
import { esAlmacenero, esCajero } from '../auth/roleAccess';
import { useStore } from '../data/store';
import { backend, persistencia } from '../data/backend';
import type { Cliente, Item, Operacion } from '../data/types';
import { buscarRepetidos, nombreCompleto, reglasCliente } from '../lib/duplicados';
import { ahora, bs, coincide, enRango, fecha, fechaHora, num } from '../lib/format';

type Clase = 'venta' | 'compra';
const TIPOS: Record<Clase, Operacion['tipo'][]> = { venta: ['Contado', 'Crédito'], compra: ['Contado', 'QR', 'Crédito'] };
const txt = (c: Clase) => c === 'venta'
  ? { titulo: 'Ventas', nueva: 'Nueva venta', tercero: 'Cliente', sub: 'Registra las ventas y realiza búsquedas' }
  : { titulo: 'Compras', nueva: 'Nueva compra', tercero: 'Proveedor', sub: 'Registra las compras a proveedores y realiza búsquedas' };

export function ListaOperaciones({ clase }: { clase: Clase }) {
  const s = useStore();
  const { usuario } = useAuth();
  const soloConsulta = esCajero(usuario?.Rol) || esAlmacenero(usuario?.Rol);
  const t = txt(clase);
  const [q, setQ] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [tipo, setTipo] = useState('');
  const [anulando, setAnulando] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  // Las ventas antiguas con QR se siguen pudiendo filtrar, pero ya no se registran nuevas.
  const tipos = [...new Set([...TIPOS[clase], ...(clase === 'venta' ? s.ventas : s.compras).map((o) => o.tipo)])];
  const filas = s.enSucursal(clase === 'venta' ? s.ventas : s.compras)
    .filter((o) => coincide(o.tercero, q) && enRango(o.fecha, desde, hasta) && (!tipo || o.tipo === tipo))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <>
      <PageHeader titulo={t.titulo} subtitulo={t.sub}>
        <Link className="btn primary" to="nueva"><Plus size={16} /> {t.nueva}</Link>
      </PageHeader>
      <div className="card filters">
        <Field label={t.tercero}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Buscar por ${t.tercero.toLowerCase()}…`} /></Field>
        <Field label="Desde"><input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></Field>
        <Field label="Hasta"><input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></Field>
        <Field label="Tipo"><select value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="">Todos</option>{tipos.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <button className="btn" onClick={() => { setQ(''); setDesde(''); setHasta(''); setTipo(''); }}>Limpiar</button>
      </div>
      <div className="card">
        <Table<Operacion> filas={filas} columnas={[
          { titulo: 'N.º', celda: (o) => num(o.id) },
          { titulo: 'Fecha', celda: (o) => fechaHora(o.fecha) },
          { titulo: t.tercero, celda: (o) => o.tercero },
          { titulo: 'Sucursal', celda: (o) => o.sucursal },
          { titulo: 'Tipo', celda: (o) => o.tipo },
          { titulo: 'Total', num: true, celda: (o) => bs(o.total) },
          { titulo: 'Estado', celda: (o) => <Badge>{o.estado}</Badge> },
          { titulo: 'Acciones', celda: (o) => (
            <div className="row tight">
              <Link className="icon info" title="Ver detalle" aria-label="Ver detalle" to={String(o.id)}><Eye size={16} /></Link>
              {!soloConsulta && o.estado !== 'Anulado' && <IconButton label="Anular" tono="bad" onClick={() => setAnulando(o.id)}><Ban size={16} /></IconButton>}
            </div>
          ) },
        ]} />
      </div>
      {anulando !== null && (
        <Modal titulo={`Anular ${clase} ${num(anulando)}`} onClose={() => setAnulando(null)}>
          <p>El registro se conserva como anulado y el stock se revierte. No se puede deshacer.</p>
          {error && <p className="bad" role="alert">{error}</p>}
          <div className="row end">
            <button className="btn" onClick={() => setAnulando(null)}>Volver</button>
            <button className="btn danger" disabled={guardando} onClick={async () => {
              setGuardando(true);
              setError('');
              try {
                await s.anular(clase, anulando);
                setAnulando(null);
              } catch (e) {
                setError(e instanceof Error ? e.message : `No se pudo anular la ${clase}.`);
              } finally {
                setGuardando(false);
              }
            }}>{guardando ? 'Anulando…' : 'Anular'}</button>
          </div>
        </Modal>
      )}
    </>
  );
}

export function NuevaOperacion({ clase }: { clase: Clase }) {
  const s = useStore();
  const t = txt(clase);
  const esVenta = clase === 'venta';
  const { usuario } = useAuth();
  const cajero = esCajero(usuario?.Rol);
  const sucursalFija = cajero || esAlmacenero(usuario?.Rol);
  const ir = useNavigate();
  const [tercero, setTercero] = useState('');
  const [sucursal, setSucursal] = useState(
    s.sucursal === 'Todas'
      ? s.sucursales[0] ?? (sucursalFija && usuario?.sucursal !== 'Sin asignar' ? usuario?.sucursal ?? '' : '')
      : s.sucursal,
  );
  const [tipo, setTipo] = useState<Operacion['tipo']>('Contado');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [descuento, setDescuento] = useState(0);
  const [recibido, setRecibido] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const clienteVacio = { nombre: '', apellido: '', ci: '', referencia: '', correo: '', credito: 0, fechaNacimiento: '1990-01-01' };
  const [nuevoCliente, setNuevoCliente] = useState<Omit<Cliente, 'id'> | null>(null);
  const [errorCliente, setErrorCliente] = useState('');
  const [guardandoCliente, setGuardandoCliente] = useState(false);
  const avisosDe = (c: Omit<Cliente, 'id'>, existentes: Cliente[]) => buscarRepetidos({ ...c, id: 0 }, existentes, reglasCliente, nombreCompleto);
  const avisosCliente = nuevoCliente ? avisosDe(nuevoCliente, s.clientes) : {};
  const guardarCliente = async () => {
    if (!nuevoCliente) return;
    setGuardandoCliente(true);
    setErrorCliente('');
    try {
      const actuales = await backend.clientes();
      s.setClientes(actuales);
      if (Object.keys(avisosDe(nuevoCliente, actuales)).length) return; // la advertencia aparece en el campo
      const creado = await persistencia.cliente.crear(nuevoCliente);
      s.setClientes([...actuales, creado]);
      setTercero(`${creado.nombre} ${creado.apellido}`);
      setNuevoCliente(null);
    } catch (e) {
      setErrorCliente(e instanceof Error ? e.message : 'No se pudo registrar el cliente.');
    } finally {
      setGuardandoCliente(false);
    }
  };
  const clienteValido = !!nuevoCliente && !Object.keys(avisosCliente).length && !!nuevoCliente.nombre.trim() && !!nuevoCliente.apellido.trim() && !!nuevoCliente.ci.trim() && /^\d+$/.test(nuevoCliente.referencia.trim());
  useEffect(() => {
    if (!sucursal && s.sucursales.length) setSucursal(s.sucursales[0]);
  }, [s.sucursales, sucursal]);

  const terceros = esVenta ? s.clientes.map((c) => `${c.nombre} ${c.apellido}`) : s.proveedores.map((p) => `${p.nombre} ${p.apellido}`.trim());
  const proveedor = esVenta ? undefined : s.proveedores.find((p) => nombreCompleto(p).toLowerCase() === tercero.trim().toLowerCase());
  /** En una compra solo valen los productos asignados al proveedor elegido. */
  const loVende = (id: number) => esVenta || (!!proveedor && s.productos.find((p) => p.id === id)?.proveedorId === proveedor.id);
  const ajenos = proveedor ? items.filter((i) => !loVende(i.productoId)) : [];
  const encontrados = s.productos.filter((p) => (!esVenta || p.estado === 'Disponible') && loVende(p.id) && coincide(`${p.codigo} ${p.nombre}`, q));
  const stock = (id: number) => s.productos.find((p) => p.id === id)?.stock ?? 0;
  const maximo = (id: number) => (esVenta ? stock(id) : 1_000_000);

  const cambiar = (id: number, cambios: Partial<Item>) => setItems((l) => l.map((i) => (i.productoId === id ? { ...i, ...cambios } : i)));
  const agregar = (id: number) => {
    const p = s.productos.find((x) => x.id === id)!;
    if (maximo(id) < 1 || !loVende(id)) return;
    setItems((l) => l.some((i) => i.productoId === id)
      ? l.map((i) => (i.productoId === id ? { ...i, cantidad: Math.min(maximo(id), i.cantidad + 1) } : i))
      : [...l, { productoId: id, codigo: p.codigo, nombre: p.nombre, cantidad: 1, precio: p.precio }]);
  };

  const redondear = (n: number) => Math.round(n * 100) / 100;
  const subtotal = redondear(items.reduce((a, i) => a + i.cantidad * i.precio, 0));
  const rebaja = esVenta ? redondear((subtotal * descuento) / 100) : 0;
  const total = redondear(subtotal - rebaja);
  const pago = tipo === 'Contado' && esVenta ? Number(recibido || 0) : tipo === 'Crédito' ? Number(recibido || 0) : total;
  const falta = !tercero.trim() ? `Elige ${esVenta ? 'un cliente' : 'un proveedor'}.`
    : !esVenta && !proveedor ? 'Elige un proveedor registrado.'
    : ajenos.length ? `${nombreCompleto(proveedor!)} no vende: ${ajenos.map((i) => i.nombre).join(', ')}. Quita esos productos.`
    : !items.length ? 'Agrega al menos un producto.'
    : items.some((i) => i.cantidad < 1 || i.precio <= 0) ? 'Revisa cantidades y precios.'
    : esVenta && tipo === 'Contado' && pago < total ? 'El pago recibido no cubre el total.'
    : tipo === 'Crédito' && pago > total ? 'El anticipo supera el total.' : '';

  const confirmar = async () => {
    setGuardando(true);
    setError('');
    try {
      const id = await s.registrar(clase, {
        fecha: ahora(), tercero: tercero.trim(), sucursal, tipo, items, descuento: rebaja, total,
        pagado: tipo === 'Crédito' ? pago : total, recibido: pago, estado: 'Completado', observaciones, vendedor: usuario?.nombre ?? 'Usuario',
      });
      ir(`/${clase}s/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : `No se pudo registrar la ${clase}.`);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeader titulo={esVenta ? 'Registrar venta' : 'Registrar compra'} subtitulo="Completa la información y agrega los productos" />
      <div className="card filters">
        <Field label={t.tercero}>
          <input list="terceros" value={tercero} onChange={(e) => setTercero(e.target.value)} placeholder={`Buscar ${t.tercero.toLowerCase()}…`} />
          <datalist id="terceros">{terceros.map((x) => <option key={x} value={x} />)}</datalist>
        </Field>
        {esVenta && <button type="button" className="btn" onClick={() => { setErrorCliente(''); setNuevoCliente({ ...clienteVacio }); }}><UserPlus size={16} /> Nuevo cliente</button>}
        <Field label="Tipo"><select value={tipo} onChange={(e) => { setTipo(e.target.value as Operacion['tipo']); setRecibido(''); }}>{TIPOS[clase].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Sucursal">
          {sucursalFija
            ? <input value={sucursal || 'Sin sucursal asignada'} readOnly />
            : <select value={sucursal} onChange={(e) => setSucursal(e.target.value)}>{s.sucursales.map((x) => <option key={x}>{x}</option>)}</select>}
        </Field>
        <Field label="Fecha (automática)"><input value={fechaHora(ahora())} readOnly /></Field>
      </div>
      <div className="two">
        <div className="card">
          <h2>Productos</h2>
          <input style={{ width: '100%' }} value={q} autoFocus onChange={(e) => setQ(e.target.value)} placeholder="Nombre o código (Enter agrega el primero)"
            onKeyDown={(e) => { if (e.key === 'Enter' && encontrados[0]) { agregar(encontrados[0].id); setQ(''); } }} />
          <Table filas={encontrados} porPagina={6} vacio={esVenta ? undefined
            : !proveedor ? 'Elige primero un proveedor para ver los productos que vende.'
            : q ? 'Este proveedor no vende ningún producto con ese nombre o código.'
            : 'Este proveedor no tiene productos asignados. Asígnalos en Productos.'} columnas={[
            { titulo: 'Código', celda: (p) => p.codigo },
            { titulo: 'Producto', celda: (p) => p.nombre },
            { titulo: 'Precio', num: true, celda: (p) => bs(p.precio) },
            { titulo: 'Stock', num: true, celda: (p) => <span className={p.stock <= p.stockMinimo ? 'bad' : ''}>{p.stock}</span> },
            { titulo: 'Acción', celda: (p) => <button className="btn small" disabled={maximo(p.id) < 1} onClick={() => agregar(p.id)}>+ Agregar</button> },
          ]} />
        </div>
        <div className="card">
          <h2>Detalle de la {clase}</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Producto</th><th>Cantidad</th><th className="num">{esVenta ? 'Precio' : 'Costo unit.'}</th><th className="num">Subtotal</th><th /></tr></thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.productoId}>
                    <td>{i.nombre}{ajenos.includes(i) && <div><small className="bad">No lo vende este proveedor</small></div>}</td>
                    <td><span className="qty">
                      <button className="btn small" aria-label="Menos" disabled={i.cantidad <= 1} onClick={() => cambiar(i.productoId, { cantidad: i.cantidad - 1 })}>−</button>
                      <input aria-label={`Cantidad de ${i.nombre}`} inputMode="numeric" value={i.cantidad} onChange={(e) => cambiar(i.productoId, { cantidad: Math.min(maximo(i.productoId), Math.max(0, parseInt(e.target.value) || 0)) })} />
                      <button className="btn small" aria-label="Más" disabled={i.cantidad >= maximo(i.productoId)} onClick={() => cambiar(i.productoId, { cantidad: i.cantidad + 1 })}>+</button>
                    </span></td>
                    <td className="num">{esVenta ? bs(i.precio) : <input aria-label={`Costo de ${i.nombre}`} type="number" min="0" step="0.01" style={{ width: 90 }} value={i.precio} onChange={(e) => cambiar(i.productoId, { precio: Number(e.target.value) })} />}</td>
                    <td className="num">{bs(i.cantidad * i.precio)}</td>
                    <td><IconButton label="Quitar" tono="bad" onClick={() => setItems(items.filter((x) => x.productoId !== i.productoId))}><Trash2 size={16} /></IconButton></td>
                  </tr>
                ))}
                {!items.length && <tr><td colSpan={5} className="empty">Aún no agregaste productos.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="totals">
            <span>Subtotal</span><span className="num">{bs(subtotal)}</span>
            {esVenta && <>
              <span>Descuento (%)</span><span className="num"><input type="number" min="0" max="100" style={{ width: 80 }} value={descuento} onChange={(e) => setDescuento(Math.min(100, Math.max(0, Number(e.target.value))))} /> {bs(rebaja)}</span>
            </>}
            <span className="big">Total a pagar</span><span className="num big">{bs(total)}</span>
            {(tipo === 'Crédito' || (esVenta && tipo === 'Contado')) && <>
              <span>{tipo === 'Crédito' ? 'Anticipo' : 'Pago recibido'}</span>
              <span className="num"><input type="number" min="0" step="0.01" style={{ width: 120 }} value={recibido} onChange={(e) => setRecibido(e.target.value)} /></span>
              <span>{tipo === 'Crédito' ? 'Saldo pendiente' : 'Cambio'}</span>
              <span className="num">{bs(Math.max(0, tipo === 'Crédito' ? total - pago : pago - total))}</span>
            </>}
          </div>
          <Field label="Observaciones (opcional)"><textarea rows={2} value={observaciones} onChange={(e) => setObservaciones(e.target.value)} /></Field>
          {error && <p className="bad" role="alert">{error}</p>}
          <div className="row end">
            {falta && <span className={ajenos.length ? 'bad' : 'muted'}>{falta}</span>}
            <button className="btn" onClick={() => ir(`/${clase}s`)}>Cancelar</button>
            <button className="btn success" disabled={!!falta || guardando} onClick={() => void confirmar()}>{guardando ? 'Guardando…' : `Confirmar ${clase}`}</button>
          </div>
        </div>
      </div>
      {nuevoCliente && (
        <Modal titulo="Registrar cliente" onClose={() => setNuevoCliente(null)}>
          <form onSubmit={(e) => { e.preventDefault(); if (clienteValido) void guardarCliente(); }}>
            <div className="form-grid">
              <Field label="Nombre"><input autoFocus value={nuevoCliente.nombre} onChange={(e) => setNuevoCliente({ ...nuevoCliente, nombre: e.target.value })} required /></Field>
              <Field label="Apellido" aviso={avisosCliente.apellido}><input value={nuevoCliente.apellido} onChange={(e) => setNuevoCliente({ ...nuevoCliente, apellido: e.target.value })} required /></Field>
              <Field label="Carnet (CI)" aviso={avisosCliente.ci}><input value={nuevoCliente.ci} onChange={(e) => setNuevoCliente({ ...nuevoCliente, ci: e.target.value })} required /></Field>
              <Field label="Teléfono" aviso={avisosCliente.referencia}><input type="tel" inputMode="numeric" value={nuevoCliente.referencia} onChange={(e) => setNuevoCliente({ ...nuevoCliente, referencia: e.target.value.replace(/\D/g, '') })} required /></Field>
              <Field label="Correo (opcional)" aviso={avisosCliente.correo}><input type="email" value={nuevoCliente.correo} onChange={(e) => setNuevoCliente({ ...nuevoCliente, correo: e.target.value })} /></Field>
              <Field label="Límite de crédito (Bs)"><input type="number" min={0} value={nuevoCliente.credito} onChange={(e) => setNuevoCliente({ ...nuevoCliente, credito: Number(e.target.value) })} /></Field>
            </div>
            {errorCliente && <p className="bad" role="alert">{errorCliente}</p>}
            <div className="row end">
              <button type="button" className="btn" onClick={() => setNuevoCliente(null)}>Cancelar</button>
              <button type="submit" className="btn primary" disabled={!clienteValido || guardandoCliente}>{guardandoCliente ? 'Guardando…' : 'Registrar y seleccionar'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

export function DetalleOperacion({ clase }: { clase: Clase }) {
  const s = useStore();
  const { id } = useParams();
  const o = (clase === 'venta' ? s.ventas : s.compras).find((x) => x.id === Number(id));
  if (!o) return <p>No existe esa {clase}. <Link to={`/${clase}s`}>Volver</Link></p>;
  const subtotal = o.total + o.descuento;
  return (
    <>
      <PageHeader titulo={`Información de ${clase}`} subtitulo={`N.º ${num(o.id)} · ${txt(clase).tercero}: ${o.tercero}`}>
        <Link className="btn" to={`/${clase}s`}>Volver</Link>
        <button className="btn primary" onClick={() => window.print()}><Printer size={16} /> Imprimir comprobante</button>
      </PageHeader>
      <div className="stats">
        <div className="card stat"><span className="label">Estado</span><div><Badge>{o.estado}</Badge></div></div>
        <div className="card stat"><span className="label">Fecha y hora</span><b>{fecha(o.fecha)} {o.fecha.slice(11)}</b></div>
        <div className="card stat"><span className="label">Sucursal</span><b>{o.sucursal}</b></div>
        <div className="card stat"><span className="label">Encargado</span><b>{o.vendedor}</b></div>
      </div>
      <div className="card">
        <h2>Productos</h2>
        <Table<Item> filas={o.items} porPagina={1000} columnas={[
          { titulo: 'Código', celda: (i) => i.codigo },
          { titulo: 'Producto', celda: (i) => i.nombre },
          { titulo: 'Precio unidad', num: true, celda: (i) => bs(i.precio) },
          { titulo: 'Cantidad', num: true, celda: (i) => i.cantidad },
          { titulo: 'Subtotal', num: true, celda: (i) => bs(i.cantidad * i.precio) },
        ]} />
      </div>
      <div className="three">
        <div className="card"><h2>Resumen económico</h2><div className="totals">
          <span>Subtotal</span><span className="num">{bs(subtotal)}</span>
          <span>Descuento</span><span className="num">{bs(o.descuento)}</span>
          <span className="big">Total</span><span className="num big">{bs(o.total)}</span>
        </div></div>
        <div className="card"><h2>Información del pago</h2><div className="totals">
          <span>Método</span><span className="num">{o.tipo}</span>
          <span>{o.tipo === 'Crédito' ? 'Pagado' : 'Pago recibido'}</span><span className="num">{bs(o.tipo === 'Crédito' ? o.pagado : o.recibido)}</span>
          <span>{o.tipo === 'Crédito' ? 'Saldo' : 'Cambio'}</span><span className="num">{bs(o.tipo === 'Crédito' ? o.total - o.pagado : o.recibido - o.total)}</span>
        </div></div>
        <div className="card"><h2>Observaciones</h2><p>{o.observaciones || 'Sin observaciones.'}</p></div>
      </div>
    </>
  );
}
