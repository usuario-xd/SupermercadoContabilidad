import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { Badge, Field, PageHeader, Stat, Table } from '../components/ui';
import { SUCURSALES } from '../data/mock';
import { useStore } from '../data/store';
import type { Operacion } from '../data/types';
import { ahora, bs, enRango, exportarCsv, fechaHora } from '../lib/format';

const vigentes = (l: Operacion[]) => l.filter((o) => o.estado !== 'Anulado');
const total = (l: Operacion[]) => l.reduce((a, o) => a + o.total, 0);
const pendiente = (l: Operacion[]) => l.reduce((a, o) => a + o.total - o.pagado, 0);

export function Panel() {
  const s = useStore();
  const mes = ahora().slice(0, 7);
  const ventas = vigentes(s.enSucursal(s.ventas));
  const compras = vigentes(s.enSucursal(s.compras));
  const delMes = (l: Operacion[]) => l.filter((o) => o.fecha.startsWith(mes));
  const ultimos = [...ventas.map((o) => ({ o, clase: 'Venta' })), ...compras.map((o) => ({ o, clase: 'Compra' }))].sort((a, b) => b.o.fecha.localeCompare(a.o.fecha)).slice(0, 6);
  const bajos = s.productos.filter((p) => p.stock <= p.stockMinimo);
  return (
    <>
      <PageHeader titulo="Panel principal" subtitulo="Resumen general del negocio">
        <Link className="btn primary" to="/ventas/nueva">Nueva venta</Link>
        <Link className="btn" to="/compras/nueva">Nueva compra</Link>
      </PageHeader>
      <div className="stats">
        <Stat label="Ventas del mes" valor={bs(total(delMes(ventas)))} />
        <Stat label="Compras del mes" valor={bs(total(delMes(compras)))} />
        <Stat label="Cuentas por cobrar" valor={bs(pendiente(ventas))} tono="ok" />
        <Stat label="Cuentas por pagar" valor={bs(pendiente(compras))} tono="bad" />
      </div>
      <div className="wide-left">
        <div className="card">
          <div className="row between"><h2>Últimos movimientos</h2><Link to="/ventas">Ver ventas →</Link></div>
          <Table filas={ultimos} columnas={[
            { titulo: 'Fecha', celda: (m) => fechaHora(m.o.fecha) },
            { titulo: 'Operación', celda: (m) => <Badge tono={m.clase === 'Venta' ? 'info' : 'warn'}>{m.clase}</Badge> },
            { titulo: 'Sucursal', celda: (m) => m.o.sucursal },
            { titulo: 'Importe', num: true, celda: (m) => bs(m.o.total) },
            { titulo: 'Estado', celda: (m) => <Badge>{m.o.estado}</Badge> },
          ]} />
        </div>
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card">
            <h2>Ventas del mes por sucursal</h2>
            {SUCURSALES.map((n) => <p key={n} className="row between"><span>{n}</span><b>{bs(total(delMes(vigentes(s.ventas)).filter((o) => o.sucursal === n)))}</b></p>)}
          </div>
          <div className="card">
            <h2>Alertas de stock</h2>
            {bajos.map((p) => <p key={p.id} className="row between"><span>{p.nombre}</span><Badge tono="bad">{`${p.stock} u.`}</Badge></p>)}
            {!bajos.length && <p className="muted">Todo en orden.</p>}
            <Link to="/inventario">Ir a inventario →</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function Reportes() {
  const s = useStore();
  const [desde, setDesde] = useState(() => `${ahora().slice(0, 7)}-01`);
  const [hasta, setHasta] = useState(() => ahora().slice(0, 10));
  const filtrar = (l: Operacion[]) => vigentes(s.enSucursal(l)).filter((o) => enRango(o.fecha, desde, hasta));
  const ventas = filtrar(s.ventas);
  const compras = filtrar(s.compras);
  const unidades = new Map<string, number>();
  ventas.forEach((v) => v.items.forEach((i) => unidades.set(i.nombre, (unidades.get(i.nombre) ?? 0) + i.cantidad)));
  const top = [...unidades].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const semanas = [1, 2, 3, 4, 5].map((n) => {
    const en = (o: Operacion) => Math.ceil(Number(o.fecha.slice(8, 10)) / 7) === n;
    return { n, v: total(ventas.filter(en)), c: total(compras.filter(en)) };
  });
  const max = Math.max(1, ...semanas.flatMap((x) => [x.v, x.c]));

  const ops = (l: Operacion[]) => [['N.º', 'Fecha', 'Tercero', 'Sucursal', 'Tipo', 'Total', 'Pagado'], ...l.map((o) => [o.id, fechaHora(o.fecha), o.tercero, o.sucursal, o.tipo, o.total.toFixed(2), o.pagado.toFixed(2)])];
  const descargas: [string, string, () => (string | number)[][]][] = [
    ['Ventas', 'Transacciones del periodo', () => ops(ventas)],
    ['Compras', 'Adquisiciones del periodo', () => ops(compras)],
    ['Inventario', 'Stock actual', () => [['Código', 'Producto', 'Stock', 'Mínimo', 'Precio'], ...s.productos.map((p) => [p.codigo, p.nombre, p.stock, p.stockMinimo, p.precio.toFixed(2)])]],
    ['Productos', 'Unidades vendidas', () => [['Producto', 'Unidades'], ...[...unidades].sort((a, b) => b[1] - a[1])]],
    ['Clientes', 'Datos de contacto', () => [['Nombre', 'CI', 'Teléfono'], ...s.clientes.map((c) => [`${c.nombre} ${c.apellido}`, c.ci, c.referencia])]],
    ['Proveedores', 'Datos de contacto', () => [['NIT', 'Nombre', 'Teléfono'], ...s.proveedores.map((p) => [p.nit, p.nombre, p.telefono])]],
  ];

  return (
    <>
      <PageHeader titulo="Reportes" subtitulo="Analiza el rendimiento del negocio">
        <button className="btn primary" onClick={() => window.print()}><Printer size={16} /> Exportar PDF</button>
      </PageHeader>
      <div className="card filters">
        <Field label="Desde"><input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></Field>
        <Field label="Hasta"><input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></Field>
      </div>
      <div className="stats">
        <Stat label="Total de ventas" valor={bs(total(ventas))} nota={`${ventas.length} transacciones`} />
        <Stat label="Total de compras" valor={bs(total(compras))} nota={`${new Set(compras.map((c) => c.tercero)).size} proveedores`} />
        <Stat label="Ventas − compras" valor={bs(total(ventas) - total(compras))} tono={total(ventas) >= total(compras) ? 'ok' : 'bad'} nota="No es utilidad neta: falta el costo de ventas" />
        <Stat label="Unidades vendidas" valor={[...unidades.values()].reduce((a, b) => a + b, 0)} />
      </div>
      <div className="two">
        <div className="card">
          <h2>Ventas vs. compras por semana del mes</h2>
          <div className="chart" role="img" aria-label={semanas.map((x) => `Semana ${x.n}: ventas ${bs(x.v)}, compras ${bs(x.c)}`).join('. ')}>
            {semanas.map((x) => (
              <div key={x.n}>
                <div className="bars"><i style={{ height: `${(x.v / max) * 100}%` }} title={`Ventas ${bs(x.v)}`} /><i style={{ height: `${(x.c / max) * 100}%` }} title={`Compras ${bs(x.c)}`} /></div>
                <small className="muted">Sem {x.n}</small>
              </div>
            ))}
          </div>
          <p className="row"><span><i className="dot" />Ventas</span><span><i className="dot alt" />Compras</span></p>
        </div>
        <div className="card">
          <h2>Productos más vendidos</h2>
          {top.map(([nombre, u]) => <div key={nombre}><div className="row between"><span>{nombre}</span><span className="muted">{u} un.</span></div><div className="meter"><i style={{ width: `${(u / top[0][1]) * 100}%` }} /></div></div>)}
          {!top.length && <p className="muted">Sin ventas en el periodo.</p>}
        </div>
      </div>
      <div className="three no-print">
        {descargas.map(([nombre, detalle, filas]) => (
          <div className="card row between" key={nombre}>
            <div><b>{nombre}</b><br /><small className="muted">{detalle}</small></div>
            <button className="btn small" onClick={() => exportarCsv(nombre.toLowerCase(), filas())}><Download size={14} /> Exportar</button>
          </div>
        ))}
      </div>
    </>
  );
}
