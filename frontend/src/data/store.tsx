import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import { esAlmacenero, esCajero, esContador } from '../auth/roleAccess';
import { backend } from './backend';
import type { Asiento, Cliente, Cuenta, Operacion, Producto, Proveedor, RegistroInventario } from './types';

function useStoreValue() {
  const { usuario } = useAuth();
  const cajero = esCajero(usuario?.Rol);
  const almacenero = esAlmacenero(usuario?.Rol);
  const contador = esContador(usuario?.Rol);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [inventarios, setInventarios] = useState<RegistroInventario[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [ventas, setVentas] = useState<Operacion[]>([]);
  const [compras, setCompras] = useState<Operacion[]>([]);
  const [asientos, setAsientos] = useState<Asiento[]>([]);
  const [sucursales, setSucursales] = useState<string[]>([]);
  const [sucursal, setSucursal] = useState('Todas');
  const [apiErrores, setApiErrores] = useState<string[]>([]);

  const cargar = <T,>(
    recurso: string,
    obtener: () => Promise<T>,
    guardar: (datos: T) => void,
  ) => {
    obtener().then(
      (datos) => {
        guardar(datos);
        setApiErrores((actuales) => actuales.filter((item) => !item.startsWith(`${recurso}:`)));
      },
      (error: unknown) => {
        const detalle = error instanceof Error ? error.message : 'Error desconocido';
        setApiErrores((actuales) => [...actuales.filter((item) => !item.startsWith(`${recurso}:`)), `${recurso}: ${detalle}`]);
      },
    );
  };

  useEffect(() => {
    cargar('Productos', backend.productos, setProductos);
    if (cajero) {
      cargar('Clientes', backend.clientes, setClientes);
      cargar('Ventas', backend.ventas, setVentas);
      return;
    }
    if (almacenero) {
      cargar('Proveedores', backend.proveedores, setProveedores);
      cargar('Compras', backend.compras, setCompras);
      cargar('Inventario', backend.inventarios, setInventarios);
      return;
    }
    if (contador) {
      cargar('Plan de cuentas', backend.cuentas, setCuentas);
      cargar('Ventas', backend.ventas, setVentas);
      cargar('Compras', backend.compras, setCompras);
      cargar('Asientos contables', backend.asientos, setAsientos);
      return;
    }
    cargar('Clientes', backend.clientes, setClientes);
    cargar('Proveedores', backend.proveedores, setProveedores);
    cargar('Plan de cuentas', backend.cuentas, setCuentas);
    cargar('Sucursales', backend.sucursales, setSucursales);
    cargar('Inventario', backend.inventarios, setInventarios);
    cargar('Ventas', backend.ventas, setVentas);
    cargar('Compras', backend.compras, setCompras);
    cargar('Asientos contables', backend.asientos, setAsientos);
  }, [almacenero, cajero, contador]);

  const recargarProductos = async () => {
    try {
      setProductos(await backend.productos());
      setApiErrores((actuales) => actuales.filter((item) => !item.startsWith('Productos:')));
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error desconocido';
      setApiErrores((actuales) => [...actuales.filter((item) => !item.startsWith('Productos:')), `Productos: ${detalle}`]);
    }
  };

  const recargarInventarios = async () => {
    try {
      setInventarios(await backend.inventarios());
      setApiErrores((actuales) => actuales.filter((item) => !item.startsWith('Inventario:')));
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error desconocido';
      setApiErrores((actuales) => [...actuales.filter((item) => !item.startsWith('Inventario:')), `Inventario: ${detalle}`]);
    }
  };

  const registrar = async (clase: 'venta' | 'compra', datos: Omit<Operacion, 'id'>) => {
    const nueva = await backend.crearOperacion(clase, datos, clientes, proveedores);
    (clase === 'venta' ? setVentas : setCompras)((lista) => [nueva, ...lista]);
    await recargarProductos();
    await recargarInventarios();
    return nueva.id;
  };

  const anular = async (clase: 'venta' | 'compra', id: number) => {
    const lista = clase === 'venta' ? ventas : compras;
    const operacion = lista.find((item) => item.id === id);
    if (!operacion || operacion.estado === 'Anulado') return;
    const actualizada = await backend.actualizarOperacion(clase, id, { estado: 'Anulado' });
    (clase === 'venta' ? setVentas : setCompras)((items) => items.map((item) => item.id === id ? actualizada : item));
    await recargarProductos();
  };

  const abonar = async (clase: 'venta' | 'compra', id: number, monto: number) => {
    const lista = clase === 'venta' ? ventas : compras;
    const operacion = lista.find((item) => item.id === id);
    if (!operacion || operacion.estado === 'Anulado') return;
    const actualizada = await backend.actualizarOperacion(clase, id, {
      pagado: Math.min(operacion.total, operacion.pagado + monto),
    });
    (clase === 'venta' ? setVentas : setCompras)((items) => items.map((item) => item.id === id ? actualizada : item));
  };

  const crearAsiento = async (asiento: Asiento) => {
    const numero = Math.max(0, ...asientos.map((item) => item.id)) + 1;
    const creado = await backend.crearAsiento(asiento, numero);
    setAsientos((items) => [...items, creado]);
  };

  const enSucursal = <T extends { sucursal: string }>(lista: T[]) =>
    sucursal === 'Todas' ? lista : lista.filter((item) => item.sucursal === sucursal);

  return {
    productos, setProductos, inventarios, setInventarios, recargarProductos, recargarInventarios,
    clientes, setClientes, proveedores, setProveedores,
    cuentas, setCuentas, ventas, setVentas, compras, setCompras, asientos,
    setAsientos, sucursales, sucursal, setSucursal, apiErrores, registrar, anular, abonar,
    crearAsiento, enSucursal,
  };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx)!;
