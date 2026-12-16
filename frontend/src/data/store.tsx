import { createContext, useContext, useState, type ReactNode } from 'react';
import * as mock from './mock';
import type { Operacion } from './types';

function useStoreValue() {
  const [productos, setProductos] = useState(mock.productos);
  const [clientes, setClientes] = useState(mock.clientes);
  const [proveedores, setProveedores] = useState(mock.proveedores);
  const [cuentas, setCuentas] = useState(mock.cuentas);
  const [ventas, setVentas] = useState(mock.ventas);
  const [compras, setCompras] = useState(mock.compras);
  const [asientos, setAsientos] = useState(mock.asientos);
  const [sucursal, setSucursal] = useState('Todas');

  const moverStock = (op: Pick<Operacion, 'items'>, signo: 1 | -1) =>
    setProductos((ps) => ps.map((p) => {
      const cant = op.items.filter((i) => i.productoId === p.id).reduce((s, i) => s + i.cantidad, 0);
      return cant ? { ...p, stock: p.stock + signo * cant } : p;
    }));

  const registrar = (clase: 'venta' | 'compra', datos: Omit<Operacion, 'id'>) => {
    const lista = clase === 'venta' ? ventas : compras;
    const nueva = { ...datos, id: Math.max(0, ...lista.map((o) => o.id)) + 1 };
    (clase === 'venta' ? setVentas : setCompras)([nueva, ...lista]);
    moverStock(nueva, clase === 'venta' ? -1 : 1);
    return nueva.id;
  };

  // Anular conserva el registro (en contabilidad no se borra) y revierte el stock.
  const anular = (clase: 'venta' | 'compra', id: number) => {
    const op = (clase === 'venta' ? ventas : compras).find((o) => o.id === id);
    if (!op || op.estado === 'Anulado') return;
    (clase === 'venta' ? setVentas : setCompras)((l) => l.map((o) => (o.id === id ? { ...o, estado: 'Anulado' } : o)));
    moverStock(op, clase === 'venta' ? 1 : -1);
  };

  const abonar = (clase: 'venta' | 'compra', id: number, monto: number) =>
    (clase === 'venta' ? setVentas : setCompras)((l) => l.map((o) => (o.id === id ? { ...o, pagado: Math.min(o.total, o.pagado + monto) } : o)));

  const enSucursal = <T extends { sucursal: string }>(l: T[]) => (sucursal === 'Todas' ? l : l.filter((x) => x.sucursal === sucursal));

  return { productos, setProductos, clientes, setClientes, proveedores, setProveedores, cuentas, setCuentas, ventas, compras, asientos, setAsientos, sucursal, setSucursal, registrar, anular, abonar, enSucursal };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx)!;
