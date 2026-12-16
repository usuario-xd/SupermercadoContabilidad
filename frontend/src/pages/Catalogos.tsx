import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crud } from '../components/Crud';
import { Badge, Field, PageHeader, Stat, Table, type Column } from '../components/ui';
import { useStore } from '../data/store';
import type { Cliente, Cuenta, Producto, Proveedor } from '../data/types';
import { bs, coincide } from '../lib/format';

const CATEGORIAS = ['Alimentos', 'Bebidas', 'Lácteos', 'Limpieza', 'Higiene', 'Snacks'];
const ESTADOS = ['Activo', 'Inactivo'];
const TIPOS_CUENTA = ['Activo', 'Pasivo', 'Patrimonio', 'Ingresos', 'Gastos'];

const columnasProducto: Column<Producto>[] = [
  { titulo: 'Código', celda: (p) => p.codigo },
  { titulo: 'Producto', celda: (p) => p.nombre },
  { titulo: 'Categoría', celda: (p) => p.categoria },
  { titulo: 'Precio venta', num: true, celda: (p) => bs(p.precio) },
  { titulo: 'Stock', num: true, celda: (p) => <Badge tono={p.stock <= p.stockMinimo ? 'bad' : 'ok'}>{String(p.stock)}</Badge> },
  { titulo: 'Stock mínimo', num: true, celda: (p) => p.stockMinimo },
  { titulo: 'Estado', celda: (p) => <Badge>{p.estado}</Badge> },
];

export function Productos() {
  const s = useStore();
  return <Crud<Producto> titulo="Productos" subtitulo="Gestión de productos del inventario" singular="producto"
    datos={s.productos} setDatos={s.setProductos} columnas={columnasProducto} buscarEn={(p) => `${p.codigo} ${p.nombre}`}
    filtro={{ label: 'Categoría', key: 'categoria', opciones: CATEGORIAS }}
    nuevo={{ codigo: '', nombre: '', categoria: CATEGORIAS[0], precio: 0, stock: 0, stockMinimo: 0, estado: 'Activo' }}
    campos={[{ key: 'codigo', label: 'Código' }, { key: 'nombre', label: 'Nombre' }, { key: 'categoria', label: 'Categoría', opciones: CATEGORIAS },
      { key: 'precio', label: 'Precio de venta (Bs)', type: 'number' }, { key: 'stock', label: 'Stock actual', type: 'number' },
      { key: 'stockMinimo', label: 'Stock mínimo', type: 'number' }, { key: 'estado', label: 'Estado', opciones: ESTADOS }]} />;
}

export function Clientes() {
  const s = useStore();
  return <Crud<Cliente> titulo="Clientes" subtitulo="Gestiona a los clientes" singular="cliente"
    datos={s.clientes} setDatos={s.setClientes} buscarEn={(c) => `${c.nombre} ${c.apellido} ${c.ci}`}
    columnas={[
      { titulo: 'Nombre', celda: (c) => `${c.nombre} ${c.apellido}` }, { titulo: 'Carnet', celda: (c) => c.ci },
      { titulo: 'Correo', celda: (c) => c.correo }, { titulo: 'Teléfono', celda: (c) => c.referencia },
      { titulo: 'Límite de crédito', num: true, celda: (c) => bs(c.credito) },
    ]}
    nuevo={{ nombre: '', apellido: '', ci: '', referencia: '', correo: '', credito: 0 }}
    campos={[{ key: 'nombre', label: 'Nombre' }, { key: 'apellido', label: 'Apellido' }, { key: 'ci', label: 'Carnet (CI)' },
      { key: 'referencia', label: 'Teléfono de referencia' }, { key: 'correo', label: 'Correo', type: 'email', opcional: true },
      { key: 'credito', label: 'Límite de crédito (Bs)', type: 'number' }]} />;
}

export function Proveedores() {
  const s = useStore();
  return <Crud<Proveedor> titulo="Proveedores" subtitulo="Gestión de los proveedores" singular="proveedor"
    datos={s.proveedores} setDatos={s.setProveedores} buscarEn={(p) => `${p.nombre} ${p.nit}`}
    filtro={{ label: 'Estado', key: 'estado', opciones: ESTADOS }}
    columnas={[
      { titulo: 'NIT', celda: (p) => p.nit }, { titulo: 'Nombre', celda: (p) => p.nombre }, { titulo: 'Teléfono', celda: (p) => p.telefono },
      { titulo: 'Correo', celda: (p) => p.correo }, { titulo: 'Estado', celda: (p) => <Badge>{p.estado}</Badge> },
    ]}
    nuevo={{ nit: '', nombre: '', telefono: '', correo: '', observaciones: '', estado: 'Activo' }}
    campos={[{ key: 'nit', label: 'NIT' }, { key: 'nombre', label: 'Nombre' }, { key: 'telefono', label: 'Teléfono' },
      { key: 'correo', label: 'Correo', type: 'email', opcional: true }, { key: 'observaciones', label: 'Observaciones', opcional: true },
      { key: 'estado', label: 'Estado', opciones: ESTADOS }]} />;
}

export function PlanCuentas() {
  const s = useStore();
  const ordenadas = [...s.cuentas].sort((a, b) => a.codigo.localeCompare(b.codigo));
  return <Crud<Cuenta> titulo="Plan de cuentas" subtitulo="Estructura del catálogo de cuentas contables" singular="cuenta"
    datos={ordenadas} setDatos={s.setCuentas} buscarEn={(c) => `${c.codigo} ${c.nombre}`}
    filtro={{ label: 'Tipo', key: 'tipo', opciones: TIPOS_CUENTA }}
    columnas={[
      { titulo: 'Código', celda: (c) => <b className="info">{c.codigo}</b> },
      { titulo: 'Nombre', celda: (c) => <span style={{ paddingLeft: (c.codigo.split('.').length - 1) * 14 }}>{c.nombre}</span> },
      { titulo: 'Tipo', celda: (c) => c.tipo }, { titulo: 'Nivel', num: true, celda: (c) => c.codigo.split('.').length },
      { titulo: 'Descripción', celda: (c) => c.descripcion }, { titulo: 'Estado', celda: (c) => <Badge>{c.estado}</Badge> },
    ]}
    nuevo={{ codigo: '', nombre: '', tipo: 'Activo', descripcion: '', estado: 'Activo' }}
    campos={[{ key: 'codigo', label: 'Código' }, { key: 'nombre', label: 'Nombre' }, { key: 'tipo', label: 'Tipo', opciones: TIPOS_CUENTA },
      { key: 'descripcion', label: 'Descripción', opcional: true }, { key: 'estado', label: 'Estado', opciones: ESTADOS }]} />;
}

export function Inventario() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [categoria, setCategoria] = useState('');
  const [soloBajo, setSoloBajo] = useState(false);
  const bajo = (p: Producto) => p.stock <= p.stockMinimo;
  const filas = s.productos.filter((p) => coincide(`${p.codigo} ${p.nombre}`, q) && (!categoria || p.categoria === categoria) && (!soloBajo || bajo(p)));
  const vendidos = new Map<number, number>();
  s.ventas.filter((v) => v.estado !== 'Anulado').forEach((v) => v.items.forEach((i) => vendidos.set(i.productoId, (vendidos.get(i.productoId) ?? 0) + i.cantidad)));
  const top = [...s.productos].filter((p) => vendidos.has(p.id)).sort((a, b) => vendidos.get(b.id)! - vendidos.get(a.id)!).slice(0, 5);

  return (
    <>
      <PageHeader titulo="Inventario" subtitulo="Resumen general del stock">
        <Link className="btn primary" to="/productos">Gestionar productos</Link>
      </PageHeader>
      <div className="stats">
        <Stat label="Productos" valor={s.productos.length} />
        <Stat label="Unidades en stock" valor={s.productos.reduce((a, p) => a + p.stock, 0)} />
        <Stat label="Stock bajo" valor={s.productos.filter(bajo).length} tono="bad" nota="En o bajo el mínimo" />
        <Stat label="Inactivos" valor={s.productos.filter((p) => p.estado === 'Inactivo').length} />
      </div>
      <div className="card filters">
        <Field label="Buscar"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Código o nombre…" /></Field>
        <Field label="Categoría"><select value={categoria} onChange={(e) => setCategoria(e.target.value)}><option value="">Todas</option>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <label className="row"><input type="checkbox" checked={soloBajo} onChange={(e) => setSoloBajo(e.target.checked)} /> Solo stock bajo</label>
        <button className="btn" onClick={() => { setQ(''); setCategoria(''); setSoloBajo(false); }}>Limpiar</button>
      </div>
      <div className="card"><h2>Existencias</h2><Table columnas={columnasProducto} filas={filas} /></div>
      <div className="card"><h2>Productos más vendidos</h2>
        <Table filas={top} columnas={[...columnasProducto.slice(0, 3), { titulo: 'Unidades vendidas', num: true, celda: (p) => vendidos.get(p.id) }]} />
      </div>
    </>
  );
}
