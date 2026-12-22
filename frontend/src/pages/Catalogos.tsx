import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus } from 'lucide-react';
import { Crud } from '../components/Crud';
import { Badge, Field, Modal, PageHeader, Stat, Table, type Column } from '../components/ui';
import { backend, persistencia } from '../data/backend';
import { useAuth } from '../auth/AuthContext';
import { esAlmacenero, esCajero } from '../auth/roleAccess';
import { useStore } from '../data/store';
import type { Cliente, Cuenta, Producto, Proveedor, RegistroInventario } from '../data/types';
import { nombreCompleto, reglasCliente, reglasCuenta, reglasProducto, reglasProveedor } from '../lib/duplicados';
import { ahora, bs, coincide, fecha } from '../lib/format';

const CATEGORIAS = ['Alimentos', 'Bebidas', 'Lácteos', 'Limpieza', 'Higiene', 'Snacks'];
const ESTADOS = ['Activo', 'Inactivo'];
const ESTADOS_PRODUCTO = ['Disponible', 'No disponible'];
type FormularioInventario = {
  id?: number;
  productoId: string;
  nombreProducto: string;
  stock: string;
  stockMinimo: string;
  precio: string;
};

const columnasProducto: Column<Producto>[] = [
  { titulo: 'Código', celda: (p) => p.codigo },
  { titulo: 'Producto', celda: (p) => p.nombre },
  { titulo: 'Categoría', celda: (p) => p.categoria },
  { titulo: 'Proveedor', celda: (p) => p.proveedor || <span className="warn">Sin asignar</span> },
  { titulo: 'Fecha de ingreso', celda: (p) => fecha(p.fechaIngreso) },
  { titulo: 'Precio venta', num: true, celda: (p) => bs(p.precio) },
  { titulo: 'Stock', num: true, celda: (p) => <Badge tono={p.stock <= p.stockMinimo ? 'bad' : 'ok'}>{String(p.stock)}</Badge> },
  { titulo: 'Stock mínimo', num: true, celda: (p) => p.stockMinimo },
  { titulo: 'Estado', celda: (p) => <Badge>{p.estado}</Badge> },
];

export function Productos() {
  const s = useStore();
  const { usuario } = useAuth();
  const cajero = esCajero(usuario?.Rol);
  const persistenciaProductos = {
    ...persistencia.producto,
    crear: async (item: Omit<Producto, 'id'>) => {
      const creado = await persistencia.producto.crear(item);
      await s.recargarInventarios();
      return creado;
    },
    actualizar: async (item: Producto) => {
      const actualizado = await persistencia.producto.actualizar(item);
      await s.recargarInventarios();
      return actualizado;
    },
  };
  const categorias = [...new Set([...CATEGORIAS, ...s.productos.map((producto) => producto.categoria)])];
  const proveedores = [{ valor: '', texto: 'Selecciona un proveedor' }, ...s.proveedores.map((p) => ({ valor: p.id, texto: nombreCompleto(p) }))];
  return <Crud<Producto> titulo="Productos" subtitulo="Gestión de productos del inventario" singular="producto"
    datos={s.productos} setDatos={s.setProductos} columnas={columnasProducto} buscarEn={(p) => `${p.codigo} ${p.nombre}`}
    permitirCrear={!cajero} permitirEditar={!cajero} permitirEliminar={!cajero && !esAlmacenero(usuario?.Rol)}
    filtro={{ label: 'Categoría', key: 'categoria', opciones: categorias }}
    nuevo={{ codigo: '', nombre: '', categoria: CATEGORIAS[0], precio: 0, stock: 0, stockMinimo: 0, estado: 'Disponible', fechaVencimiento: '', fechaIngreso: ahora().slice(0, 10), proveedorId: 0, proveedor: '' }}
    campos={[{ key: 'codigo', label: 'Código' }, { key: 'nombre', label: 'Nombre' }, { key: 'categoria', label: 'Categoría', opciones: categorias },
      { key: 'proveedorId', label: 'Proveedor', type: 'number', opciones: proveedores },
      { key: 'precio', label: 'Precio de venta (Bs)', type: 'number' },
      { key: 'stock', label: 'Stock actual', type: 'number' },
      { key: 'stockMinimo', label: 'Stock mínimo', type: 'number' }, { key: 'estado', label: 'Estado', opciones: ESTADOS_PRODUCTO },
      { key: 'fechaVencimiento', label: 'Fecha de vencimiento', type: 'date' },
      { key: 'fechaIngreso', label: 'Fecha de ingreso (automática)', type: 'date', soloLectura: true }]} persistencia={persistenciaProductos}
    unicos={reglasProducto} describir={(p) => `${p.codigo} · ${p.nombre}`} recargar={backend.productos}
    validar={(p) => p.fechaVencimiento && p.fechaVencimiento <= p.fechaIngreso
      ? { fechaVencimiento: 'El vencimiento debe ser posterior a la fecha de ingreso.' } : {}} />;
}

export function Clientes() {
  const s = useStore();
  const { usuario } = useAuth();
  const cajero = esCajero(usuario?.Rol);
  return <Crud<Cliente> titulo="Clientes" subtitulo="Gestiona a los clientes" singular="cliente"
    datos={s.clientes} setDatos={s.setClientes} buscarEn={(c) => `${c.nombre} ${c.apellido} ${c.ci}`}
    permitirCrear permitirEditar={!cajero} permitirEliminar={!cajero}
    columnas={[
      { titulo: 'Nombre', celda: (c) => `${c.nombre} ${c.apellido}` }, { titulo: 'Carnet', celda: (c) => c.ci },
      { titulo: 'Correo', celda: (c) => c.correo }, { titulo: 'Teléfono', celda: (c) => c.referencia },
      { titulo: 'Límite de crédito', num: true, celda: (c) => bs(c.credito) },
    ]}
    nuevo={{ nombre: '', apellido: '', ci: '', referencia: '', correo: '', credito: 0, fechaNacimiento: '' }}
    campos={[{ key: 'nombre', label: 'Nombre' }, { key: 'apellido', label: 'Apellido' }, { key: 'ci', label: 'Carnet (CI)' },
      { key: 'referencia', label: 'Teléfono de referencia', soloDigitos: true }, { key: 'correo', label: 'Correo', type: 'email', opcional: true },
      { key: 'credito', label: 'Límite de crédito (Bs)', type: 'number' },
      { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date' }]} persistencia={persistencia.cliente}
    unicos={reglasCliente} describir={nombreCompleto} recargar={backend.clientes} />;
}

export function Proveedores() {
  const s = useStore();
  const { usuario } = useAuth();
  const almacenero = esAlmacenero(usuario?.Rol);
  const [actualizandoEstado, setActualizandoEstado] = useState<number | null>(null);
  const [errorEstado, setErrorEstado] = useState('');
  const cambiarEstado = async (proveedor: Proveedor) => {
    setActualizandoEstado(proveedor.id);
    setErrorEstado('');
    try {
      const actualizado = await persistencia.proveedor.cambiarEstado(
        proveedor.id,
        proveedor.estado === 'Activo' ? 'Inactivo' : 'Activo',
      );
      s.setProveedores(s.proveedores.map((item) => item.id === actualizado.id ? actualizado : item));
    } catch (error) {
      setErrorEstado(error instanceof Error ? error.message : 'No se pudo cambiar el estado del proveedor.');
    } finally {
      setActualizandoEstado(null);
    }
  };
  const productosDe = (id: number) => s.productos.filter((p) => p.proveedorId === id);
  const persistenciaProveedores = {
    ...persistencia.proveedor,
    eliminar: async (id: number) => {
      const n = productosDe(id).length;
      if (n) throw new Error(`No se puede eliminar: tiene ${n} producto(s) asignado(s). Asígnalos antes a otro proveedor.`);
      await persistencia.proveedor.eliminar(id);
    },
  };
  return <>
    <Crud<Proveedor> titulo="Proveedores" subtitulo="Gestión de los proveedores" singular="proveedor"
    datos={s.proveedores} setDatos={s.setProveedores} buscarEn={(p) => `${p.nombre} ${p.apellido} ${p.nit}`}
    permitirEditar={!almacenero} permitirEliminar={!almacenero}
    accionesExtra={almacenero ? (p) => <button className="btn small" disabled={actualizandoEstado === p.id} onClick={() => void cambiarEstado(p)}>
      {actualizandoEstado === p.id ? 'Actualizando…' : p.estado === 'Activo' ? 'Desactivar' : 'Activar'}
    </button> : undefined}
    filtro={{ label: 'Estado', key: 'estado', opciones: ESTADOS }}
    columnas={[
      { titulo: 'NIT', celda: (p) => p.nit }, { titulo: 'Nombre', celda: (p) => `${p.nombre} ${p.apellido}`.trim() }, { titulo: 'Teléfono', celda: (p) => p.telefono },
      { titulo: 'Correo', celda: (p) => p.correo },
      { titulo: 'Productos que vende', celda: (p) => productosDe(p.id).map((x) => x.nombre).join(', ') || <span className="muted">Ninguno</span> },
      { titulo: 'Estado', celda: (p) => <Badge>{p.estado}</Badge> },
    ]}
    nuevo={{ nit: '', nombre: '', apellido: '', telefono: '', correo: '', producto_que_provee: '', estado: 'Activo' }}
    campos={[{ key: 'nit', label: 'NIT', soloDigitos: true }, { key: 'nombre', label: 'Nombre' }, { key: 'apellido', label: 'Apellido' }, { key: 'telefono', label: 'Teléfono', soloDigitos: true },
      { key: 'correo', label: 'Correo', type: 'email', opcional: true }, { key: 'producto_que_provee', label: 'Producto que provee', opcional: true },
      { key: 'estado', label: 'Estado', opciones: ESTADOS }]} persistencia={persistenciaProveedores}
    unicos={reglasProveedor} describir={nombreCompleto} recargar={backend.proveedores} />
    {errorEstado && <p className="bad" role="alert">{errorEstado}</p>}
  </>;
}

export function PlanCuentas() {
  const s = useStore();
  const ordenadas = [...s.cuentas].sort((a, b) => a.codigo.localeCompare(b.codigo));
  return <Crud<Cuenta> titulo="Plan de cuentas" subtitulo="Estructura del catálogo de cuentas contables" singular="cuenta"
    datos={ordenadas} setDatos={s.setCuentas} buscarEn={(c) => `${c.codigo} ${c.nombre}`}
    columnas={[
      { titulo: 'Código', celda: (c) => <b className="info">{c.codigo}</b> },
      { titulo: 'Nombre', celda: (c) => <span style={{ paddingLeft: (c.codigo.split('.').length - 1) * 14 }}>{c.nombre}</span> },
      { titulo: 'Nivel', num: true, celda: (c) => c.codigo.split('.').length },
    ]}
    nuevo={{ codigo: '', nombre: '' }}
    campos={[{ key: 'codigo', label: 'Código' }, { key: 'nombre', label: 'Nombre' }]} persistencia={persistencia.cuenta}
    unicos={reglasCuenta} describir={(c) => c.nombre} recargar={backend.cuentas} />;
}

export function Inventario() {
  const s = useStore();
  const { usuario } = useAuth();
  const almacenero = esAlmacenero(usuario?.Rol);
  const [q, setQ] = useState('');
  const [categoria, setCategoria] = useState('');
  const [soloBajo, setSoloBajo] = useState(false);
  const [formulario, setFormulario] = useState<FormularioInventario | null>(null);
  const [errorInventario, setErrorInventario] = useState('');
  const [guardandoInventario, setGuardandoInventario] = useState(false);
  const bajo = (p: Producto) => p.stock <= p.stockMinimo;
  const filas = s.productos.filter((p) => coincide(`${p.codigo} ${p.nombre}`, q) && (!categoria || p.categoria === categoria) && (!soloBajo || bajo(p)));
  const filasInventario = s.inventarios.filter((registro) => {
    const producto = s.productos.find((p) => p.id === registro.productoId);
    return coincide(`${registro.codigo} ${registro.nombre}`, q)
      && (!categoria || producto?.categoria === categoria)
      && (!soloBajo || registro.stock <= registro.stockMinimo);
  });
  const productosSinInventario = s.productos.filter(
    (producto) => !s.inventarios.some((registro) => registro.productoId === producto.id),
  );
  const vendidos = new Map<number, number>();
  s.ventas.filter((v) => v.estado !== 'Anulado').forEach((v) => v.items.forEach((i) => vendidos.set(i.productoId, (vendidos.get(i.productoId) ?? 0) + i.cantidad)));
  const top = [...s.productos].filter((p) => vendidos.has(p.id)).sort((a, b) => vendidos.get(b.id)! - vendidos.get(a.id)!).slice(0, 5);
  const editarInventario = (registro: RegistroInventario) => {
    setErrorInventario('');
    setFormulario({
      id: registro.id,
      productoId: String(registro.productoId),
      nombreProducto: registro.nombre,
      stock: String(registro.stock),
      stockMinimo: String(registro.stockMinimo),
      precio: String(registro.precio),
    });
  };
  const guardarInventario = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!formulario) return;
    const stock = Number(formulario.stock);
    const stockMinimo = Number(formulario.stockMinimo);
    const precio = Number(formulario.precio);
    if (!Number.isSafeInteger(stock) || stock < 0 || !Number.isSafeInteger(stockMinimo) || stockMinimo < 0 || !Number.isFinite(precio) || precio < 0) {
      setErrorInventario('Ingresa cantidades enteras no negativas y un costo válido.');
      return;
    }

    setGuardandoInventario(true);
    setErrorInventario('');
    try {
      if (formulario.id) {
        await backend.actualizarInventario({
          id: formulario.id,
          productoId: Number(formulario.productoId),
          codigo: '',
          nombre: formulario.nombreProducto,
          stock,
          stockMinimo,
          precio,
        });
      } else {
        await backend.crearInventario({
          productoId: Number(formulario.productoId),
          stock,
          stockMinimo,
          precio,
        });
      }
      await s.recargarInventarios();
      await s.recargarProductos();
      setFormulario(null);
    } catch (error) {
      setErrorInventario(error instanceof Error ? error.message : 'No se pudo guardar el inventario.');
    } finally {
      setGuardandoInventario(false);
    }
  };

  return (
    <>
      <PageHeader titulo="Inventario" subtitulo="Resumen general del stock">
        {almacenero
          ? <button className="btn primary" disabled={!productosSinInventario.length} onClick={() => {
            setErrorInventario('');
            setFormulario({
              productoId: String(productosSinInventario[0]?.id ?? ''),
              nombreProducto: '',
              stock: '0',
              stockMinimo: '0',
              precio: '0',
            });
          }}><Plus size={16} /> Agregar al inventario</button>
          : <Link className="btn primary" to="/productos">Gestionar productos</Link>}
      </PageHeader>
      <div className="stats">
        <Stat label="Productos" valor={s.productos.length} />
        <Stat label="Unidades en stock" valor={s.productos.reduce((a, p) => a + p.stock, 0)} />
        <Stat label="Stock bajo" valor={s.productos.filter(bajo).length} tono="bad" nota="En o bajo el mínimo" />
        <Stat label="No disponibles" valor={s.productos.filter((p) => p.estado === 'No disponible').length} />
      </div>
      <div className="card filters">
        <Field label="Buscar"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Código o nombre…" /></Field>
        <Field label="Categoría"><select value={categoria} onChange={(e) => setCategoria(e.target.value)}><option value="">Todas</option>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <label className="row"><input type="checkbox" checked={soloBajo} onChange={(e) => setSoloBajo(e.target.checked)} /> Solo stock bajo</label>
        <button className="btn" onClick={() => { setQ(''); setCategoria(''); setSoloBajo(false); }}>Limpiar</button>
      </div>
      {almacenero ? (
        <div className="card"><h2>Existencias</h2><Table<RegistroInventario> filas={filasInventario} columnas={[
          { titulo: 'Código', celda: (r) => r.codigo },
          { titulo: 'Producto', celda: (r) => r.nombre },
          { titulo: 'Stock', num: true, celda: (r) => <Badge tono={r.stock <= r.stockMinimo ? 'bad' : 'ok'}>{String(r.stock)}</Badge> },
          { titulo: 'Stock mínimo', num: true, celda: (r) => r.stockMinimo },
          { titulo: 'Costo unitario', num: true, celda: (r) => bs(r.precio) },
          { titulo: 'Acciones', celda: (r) => <button className="btn small" onClick={() => editarInventario(r)}><Pencil size={14} /> Actualizar</button> },
        ]} /></div>
      ) : (
        <>
          <div className="card"><h2>Existencias</h2><Table columnas={columnasProducto} filas={filas} /></div>
          <div className="card"><h2>Productos más vendidos</h2>
            <Table filas={top} columnas={[...columnasProducto.slice(0, 3), { titulo: 'Unidades vendidas', num: true, celda: (p) => vendidos.get(p.id) }]} />
          </div>
        </>
      )}
      {formulario && almacenero && (
        <Modal titulo={formulario.id ? 'Actualizar inventario' : 'Agregar al inventario'} onClose={() => setFormulario(null)}>
          <form onSubmit={guardarInventario}>
            {formulario.id
              ? <Field label="Producto"><input value={formulario.nombreProducto} readOnly /></Field>
              : <Field label="Producto">
                <select value={formulario.productoId} required onChange={(e) => setFormulario({ ...formulario, productoId: e.target.value })}>
                  {productosSinInventario.map((producto) => <option key={producto.id} value={producto.id}>{producto.codigo} · {producto.nombre}</option>)}
                </select>
              </Field>}
            <div className="form-grid">
              <Field label="Stock actual"><input type="number" min="0" step="1" required value={formulario.stock} onChange={(e) => setFormulario({ ...formulario, stock: e.target.value })} /></Field>
              <Field label="Stock mínimo"><input type="number" min="0" step="1" required value={formulario.stockMinimo} onChange={(e) => setFormulario({ ...formulario, stockMinimo: e.target.value })} /></Field>
              <Field label="Costo unitario (Bs)"><input type="number" min="0" step="0.01" required value={formulario.precio} onChange={(e) => setFormulario({ ...formulario, precio: e.target.value })} /></Field>
            </div>
            {errorInventario && <p className="bad" role="alert">{errorInventario}</p>}
            <div className="row end">
              <button type="button" className="btn" onClick={() => setFormulario(null)}>Cancelar</button>
              <button className="btn primary" disabled={guardandoInventario}>{guardandoInventario ? 'Guardando…' : 'Guardar'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
