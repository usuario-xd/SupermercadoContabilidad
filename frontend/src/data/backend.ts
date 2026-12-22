import { api } from '../lib/api';
import { ahora } from '../lib/format';
import type { Asiento, Cliente, Cuenta, Operacion, Producto, Proveedor, RegistroInventario } from './types';

type Decimal = number | string;
type BackendProducto = Omit<Producto, 'precio' | 'costo' | 'proveedorId' | 'proveedor'> & {
  precio: Decimal; costo: Decimal; Proveedor?: { id: number; nombre: string; apellido: string } | null;
};
type BackendCliente = {
  id: number;
  Nombre: string;
  Apellido: string;
  Ci: string;
  NumeroReferecnia: number;
  Correo: string;
  Credito: Decimal;
  FechaNacimineto: string;
};
type BackendProveedor = {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  Correo: string;
  Nit: string;
  Producto_que_provee: string;
  estado: string;
};
type BackendCuenta = {
  id: number;
  Codigo: string;
  Nombre: string;
};
type BackendOperacion = {
  id: number;
  Fecha: string;
  Subtotal: Decimal;
  Descuento: Decimal;
  Total: Decimal;
  Pagado: Decimal;
  Recibido: Decimal;
  TipoPago: string;
  Estado: string;
  Sucursal: string;
  Vendedor: string;
  Observaciones: string;
  Items: Operacion['items'] | null;
  Cliente?: BackendCliente;
  Proveedor?: BackendProveedor;
};
type BackendAsiento = {
  id: number;
  Fecha: string;
  Glosa: string;
  Tipo: string;
  Sucursal: string;
  lineas: Asiento['lineas'] | null;
  Debe: Decimal;
  Haber: Decimal;
  DetalleCuenta: string;
};
type BackendSucursal = { id: number; ubicacion: string };
type BackendInventario = {
  id: number;
  stock: Decimal;
  Precio: Decimal;
  stockMinimo: Decimal;
  Producto?: Pick<BackendProducto, 'id' | 'codigo' | 'nombre'> | null;
};

const numero = (value: Decimal) => Number(value);
// El backend responde en UTC; se pasa a la hora local para no mostrar otra hora (ni otro día).
const fechaLocal = (value: string) => {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const textoEstado = (value: string): Operacion['estado'] => {
  if (value === 'Completado' || value === 'Anulado') return value;
  throw new Error(`Estado de operación no compatible: ${value}`);
};
const tipoPago = (value: string): Operacion['tipo'] => {
  if (value === 'Contado' || value === 'QR' || value === 'Crédito') return value;
  throw new Error(`Tipo de pago no compatible: ${value}`);
};

export const desdeBackend = {
  producto: ({ Proveedor, ...item }: BackendProducto): Producto => ({
    ...item,
    proveedorId: Proveedor?.id ?? 0,
    proveedor: Proveedor ? `${Proveedor.nombre} ${Proveedor.apellido}`.trim() : '',
    precio: numero(item.precio),
    costo: numero(item.costo),
    fechaIngreso: item.fechaIngreso.slice(0, 10),
  }),
  cliente: (item: BackendCliente): Cliente => ({
    id: item.id,
    nombre: item.Nombre,
    apellido: item.Apellido,
    ci: item.Ci,
    referencia: String(item.NumeroReferecnia),
    correo: item.Correo,
    credito: numero(item.Credito),
    fechaNacimiento: item.FechaNacimineto.slice(0, 10),
  }),
  proveedor: (item: BackendProveedor): Proveedor => ({
    id: item.id,
    nit: item.Nit,
    nombre: item.nombre,
    apellido: item.apellido,
    telefono: item.telefono,
    correo: item.Correo,
    producto_que_provee: item.Producto_que_provee,
    estado: item.estado,
  }),
  cuenta: (item: BackendCuenta): Cuenta => ({
    id: item.id,
    codigo: item.Codigo,
    nombre: item.Nombre,
  }),
  inventario: (item: BackendInventario): RegistroInventario => ({
    id: item.id,
    productoId: item.Producto?.id ?? 0,
    codigo: item.Producto?.codigo ?? '',
    nombre: item.Producto?.nombre ?? 'Producto sin asociar',
    stock: numero(item.stock),
    stockMinimo: numero(item.stockMinimo),
    precio: numero(item.Precio),
  }),
  operacion: (item: BackendOperacion, clase: 'venta' | 'compra'): Operacion => ({
    id: item.id,
    fecha: fechaLocal(item.Fecha),
    tercero: clase === 'venta'
      ? `${item.Cliente?.Nombre ?? ''} ${item.Cliente?.Apellido ?? ''}`.trim()
      : `${item.Proveedor?.nombre ?? ''} ${item.Proveedor?.apellido ?? ''}`.trim(),
    terceroId: clase === 'venta' ? item.Cliente?.id : item.Proveedor?.id,
    sucursal: item.Sucursal,
    tipo: tipoPago(item.TipoPago),
    items: item.Items ?? [],
    descuento: numero(item.Descuento),
    total: numero(item.Total),
    pagado: numero(item.Pagado),
    recibido: numero(item.Recibido),
    estado: textoEstado(item.Estado),
    observaciones: item.Observaciones,
    vendedor: item.Vendedor,
  }),
  asiento: (item: BackendAsiento): Asiento => ({
    id: item.id,
    fecha: item.Fecha.slice(0, 10),
    glosa: item.Glosa,
    tipo: item.Tipo,
    sucursal: item.Sucursal,
    lineas: item.lineas ?? [{ codigo: item.DetalleCuenta, debe: numero(item.Debe), haber: numero(item.Haber) }],
  }),
};

function idTercero(
  clase: 'venta' | 'compra',
  tercero: string,
  clientes: Cliente[],
  proveedores: Proveedor[],
): number {
  const normalizar = (value: string) => value.trim().toLocaleLowerCase();
  const encontrado = clase === 'venta'
    ? clientes.find((item) => normalizar(`${item.nombre} ${item.apellido}`) === normalizar(tercero))
    : proveedores.find((item) => normalizar(`${item.nombre} ${item.apellido}`) === normalizar(tercero));
  if (!encontrado) throw new Error(`Selecciona un ${clase === 'venta' ? 'cliente' : 'proveedor'} registrado.`);
  return encontrado.id;
}

function operacionDto(
  clase: 'venta' | 'compra',
  item: Omit<Operacion, 'id'>,
  clientes: Cliente[],
  proveedores: Proveedor[],
) {
  return {
    Fecha: new Date(item.fecha).toISOString(),
    Subtotal: (item.total + item.descuento).toFixed(2),
    Descuento: item.descuento.toFixed(2),
    Total: item.total.toFixed(2),
    Pagado: item.pagado.toFixed(2),
    Recibido: item.recibido.toFixed(2),
    TipoPago: item.tipo,
    Estado: item.estado,
    Sucursal: item.sucursal,
    Vendedor: item.vendedor,
    Observaciones: item.observaciones,
    Items: item.items,
    ...(clase === 'venta'
      ? { idCliente: idTercero(clase, item.tercero, clientes, proveedores) }
      : { idProveedor: idTercero(clase, item.tercero, clientes, proveedores) }),
  };
}

export const backend = {
  productos: async () => (await api.get<BackendProducto[]>('/producto')).map(desdeBackend.producto),
  clientes: async () => (await api.get<BackendCliente[]>('/cliente')).map(desdeBackend.cliente),
  proveedores: async () => (await api.get<BackendProveedor[]>('/proveedor')).map(desdeBackend.proveedor),
  cuentas: async () => (await api.get<BackendCuenta[]>('/plan-cuenta')).map(desdeBackend.cuenta),
  inventarios: async () => (await api.get<BackendInventario[]>('/inventario')).map(desdeBackend.inventario),
  sucursales: async () => (await api.get<BackendSucursal[]>('/sucursales')).map((item) => item.ubicacion),
  ventas: async () => (await api.get<BackendOperacion[]>('/venta')).map((item) => desdeBackend.operacion(item, 'venta')),
  compras: async () => (await api.get<BackendOperacion[]>('/compra')).map((item) => desdeBackend.operacion(item, 'compra')),
  asientos: async () => (await api.get<BackendAsiento[]>('/asiento-contable')).map(desdeBackend.asiento),
  crearOperacion: async (
    clase: 'venta' | 'compra',
    item: Omit<Operacion, 'id'>,
    clientes: Cliente[],
    proveedores: Proveedor[],
  ) => {
    const ruta = clase === 'venta' ? '/venta' : '/compra';
    const response = await api.post<BackendOperacion>(ruta, operacionDto(clase, item, clientes, proveedores));
    return desdeBackend.operacion(response, clase);
  },
  crearInventario: async (item: Omit<RegistroInventario, 'id' | 'codigo' | 'nombre'>) =>
    desdeBackend.inventario(await api.post<BackendInventario>('/inventario', {
      stock: item.stock,
      stockMinimo: item.stockMinimo,
      Precio: item.precio.toFixed(2),
      idProducto: item.productoId,
    })),
  actualizarInventario: async (item: RegistroInventario) =>
    desdeBackend.inventario(await api.patch<BackendInventario>(`/inventario/${item.id}`, {
      stock: item.stock,
      stockMinimo: item.stockMinimo,
      Precio: item.precio.toFixed(2),
    })),
  actualizarOperacion: async (
    clase: 'venta' | 'compra',
    id: number,
    changes: Partial<Operacion>,
  ) => {
    const ruta = clase === 'venta' ? '/venta' : '/compra';
    const dto = {
      ...(changes.estado !== undefined ? { Estado: changes.estado } : {}),
      ...(changes.pagado !== undefined ? { Pagado: changes.pagado.toFixed(2) } : {}),
    };
    const response = await api.patch<BackendOperacion>(`${ruta}/${id}`, dto);
    return desdeBackend.operacion(response, clase);
  },
  crearAsiento: async (item: Asiento, numero: number) => {
    const debe = item.lineas.reduce((sum, linea) => sum + linea.debe, 0);
    const haber = item.lineas.reduce((sum, linea) => sum + linea.haber, 0);
    const response = await api.post<BackendAsiento>('/asiento-contable', {
      Numero: numero,
      Fecha: item.fecha,
      Descripcion: item.glosa,
      Origen: 'Manual',
      Estado: 'Registrado',
      DetalleCuenta: item.lineas[0]?.codigo ?? '',
      Debe: debe.toFixed(2),
      Haber: haber.toFixed(2),
      Glosa: item.glosa,
      Tipo: item.tipo,
      Sucursal: item.sucursal,
      lineas: item.lineas,
    });
    return desdeBackend.asiento(response);
  },
};

export const persistencia = {
  producto: {
    crear: async (item: Omit<Producto, 'id'>) =>
      desdeBackend.producto(await api.post<BackendProducto>('/producto', { ...productoDto(item), fechaIngreso: ahora().slice(0, 10) })),
    actualizar: async (item: Producto) =>
      desdeBackend.producto(await api.patch<BackendProducto>(`/producto/${item.id}`, productoDto(item))),
    eliminar: (id: number) => api.delete(`/producto/${id}`),
  },
  cliente: {
    crear: async (item: Omit<Cliente, 'id'>) =>
      desdeBackend.cliente(await api.post<BackendCliente>('/cliente', clienteDto(item))),
    actualizar: async (item: Cliente) =>
      desdeBackend.cliente(await api.patch<BackendCliente>(`/cliente/${item.id}`, clienteDto(item))),
    eliminar: (id: number) => api.delete(`/cliente/${id}`),
  },
  proveedor: {
    crear: async (item: Omit<Proveedor, 'id'>) =>
      desdeBackend.proveedor(await api.post<BackendProveedor>('/proveedor', proveedorDto(item))),
    cambiarEstado: async (id: number, estado: Proveedor['estado']) =>
      desdeBackend.proveedor(await api.patch<BackendProveedor>(`/proveedor/${id}`, { estado })),
    actualizar: async (item: Proveedor) =>
      desdeBackend.proveedor(await api.patch<BackendProveedor>(`/proveedor/${item.id}`, proveedorDto(item))),
    eliminar: (id: number) => api.delete(`/proveedor/${id}`),
  },
  cuenta: {
    crear: async (item: Omit<Cuenta, 'id'>) =>
      desdeBackend.cuenta(await api.post<BackendCuenta>('/plan-cuenta', cuentaDto(item))),
    actualizar: async (item: Cuenta) =>
      desdeBackend.cuenta(await api.patch<BackendCuenta>(`/plan-cuenta/${item.id}`, cuentaDto(item))),
    eliminar: (id: number) => api.delete(`/plan-cuenta/${id}`),
  },
};

export function productoDto(item: Omit<Producto, 'id'>) {
  return {
    codigo: item.codigo,
    nombre: item.nombre,
    categoria: item.categoria,
    precio: item.precio.toFixed(2),
    stock: item.stock,
    stockMinimo: item.stockMinimo,
    estado: item.estado,
    fechaVencimiento: item.fechaVencimiento,
    // fechaIngreso no se envía aquí: se fija al registrar el producto y no se modifica después.
    ...(item.proveedorId ? { Proveedor: { id: item.proveedorId } } : {}),
  };
}

export function clienteDto(item: Omit<Cliente, 'id'>) {
  return {
    Nombre: item.nombre,
    Apellido: item.apellido,
    Ci: item.ci,
    NumeroReferecnia: Number(item.referencia),
    Correo: item.correo,
    Credito: item.credito,
    FechaNacimineto: item.fechaNacimiento,
  };
}

export function proveedorDto(item: Omit<Proveedor, 'id'>) {
  return {
    nombre: item.nombre,
    apellido: item.apellido,
    telefono: item.telefono,
    Correo: item.correo,
    Nit: item.nit,
    Producto_que_provee: item.producto_que_provee,
    estado: item.estado,
  };
}

export function cuentaDto(item: Omit<Cuenta, 'id'>) {
  return {
    Codigo: item.codigo,
    Nombre: item.nombre,
  };
}
