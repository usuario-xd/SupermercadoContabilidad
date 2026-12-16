// Datos de ejemplo. Cuando el backend responda, solo cambia esta carpeta.
import type { Asiento, Cliente, Cuenta, Item, Movimiento, Operacion, Producto, Proveedor } from './types';

export const SUCURSALES = ['Sucursal Principal', 'Sucursal Secundaria'];

const p = (id: number, nombre: string, categoria: string, precio: number, stock: number, stockMinimo: number): Producto =>
  ({ id, codigo: `P${String(id).padStart(5, '0')}`, nombre, categoria, precio, stock, stockMinimo, estado: 'Activo' });

export const productos: Producto[] = [
  p(1, 'Arroz Premium 1kg', 'Alimentos', 16.5, 120, 20), p(2, 'Azúcar 1kg', 'Alimentos', 11, 65, 20),
  p(3, 'Aceite 900ml', 'Alimentos', 18, 265, 20), p(4, 'Leche 1L', 'Lácteos', 14, 8, 10),
  p(5, 'Pan de molde', 'Alimentos', 10, 2, 10), p(6, 'Papas Fritas 50g', 'Snacks', 2.5, 100, 10),
  p(7, 'Gaseosa Fanta 600ml', 'Bebidas', 8, 15, 15), p(8, 'Agua 1L', 'Bebidas', 6, 200, 20),
  p(9, 'Detergente 1kg', 'Limpieza', 13, 50, 5), p(10, 'Papel Higiénico', 'Higiene', 12.5, 215, 15),
];

export const clientes: Cliente[] = [
  ['Juan', 'Pérez Gómez', '4839201 LP', '71234567'], ['María Luisa', 'Tapia', '5920134 LP', '76543210'],
  ['Carlos', 'Mamani', '6012847 LP', '69874512'], ['Ana', 'Quispe', '7345120 CB', '72011458'],
  ['Luis', 'Choque', '3984512 LP', '70658912'],
].map(([nombre, apellido, ci, referencia], i) => ({ id: i + 1, nombre, apellido, ci, referencia, correo: `${nombre.split(' ')[0].toLowerCase()}@correo.com`, credito: 5000 }));

export const proveedores: Proveedor[] = [
  ['1023456021', 'Distribuidora Andina', '22415566'], ['2039485017', 'Industrias del Valle', '44251188'],
  ['3098127014', 'Lácteos La Paz', '22830094'], ['4012938019', 'Comercial San José', '33451020'],
].map(([nit, nombre, telefono], i) => ({ id: i + 1, nit, nombre, telefono, correo: `ventas${i + 1}@proveedor.com`, observaciones: '', estado: 'Activo' }));

const items = (...list: [number, number, number?][]): Item[] => list.map(([id, cantidad, precio]) => {
  const x = productos[id - 1];
  return { productoId: id, codigo: x.codigo, nombre: x.nombre, cantidad, precio: precio ?? x.precio };
});

function op(id: number, fecha: string, tercero: string, tipo: Operacion['tipo'], it: Item[], pagado?: number, sucursal = SUCURSALES[0]): Operacion {
  const total = it.reduce((s, i) => s + i.cantidad * i.precio, 0);
  const paid = pagado ?? total;
  return { id, fecha, tercero, sucursal, tipo, items: it, descuento: 0, total, pagado: paid, recibido: paid, estado: 'Completado', observaciones: '', vendedor: 'Luis Pérez' };
}

export const ventas: Operacion[] = [
  op(1, '2026-12-02T10:24', 'Juan Pérez Gómez', 'Contado', items([1, 2], [2, 1], [3, 1], [4, 1], [5, 1])),
  op(2, '2026-12-05T11:15', 'Comercial San José', 'QR', items([3, 40], [8, 60]), undefined, SUCURSALES[1]),
  op(3, '2026-10-15T16:40', 'Carlos Mamani', 'Crédito', items([1, 100], [9, 80]), 500),
  op(4, '2026-12-09T09:20', 'María Luisa Tapia', 'Contado', items([10, 12], [2, 8])),
  op(5, '2026-12-12T14:30', 'Ana Quispe', 'Crédito', items([3, 60], [1, 50]), 800),
  op(6, '2026-12-15T17:05', 'Luis Choque', 'QR', items([7, 24], [6, 30]), undefined, SUCURSALES[1]),
];

export const compras: Operacion[] = [
  op(1, '2026-12-03T08:30', 'Distribuidora Andina', 'Contado', items([1, 400, 12])),
  op(2, '2026-12-04T10:00', 'Industrias del Valle', 'Crédito', items([3, 200, 14], [2, 150, 8]), 1500),
  op(3, '2026-11-02T15:45', 'Lácteos La Paz', 'Crédito', items([4, 120, 10]), 0),
  op(4, '2026-12-10T09:10', 'Comercial San José', 'QR', items([9, 60, 9], [10, 90, 9]), undefined, SUCURSALES[1]),
];

const c = (id: number, codigo: string, nombre: string, tipo: string, descripcion: string): Cuenta => ({ id, codigo, nombre, tipo, descripcion, estado: 'Activo' });
export const cuentas: Cuenta[] = [
  c(1, '1', 'ACTIVO', 'Activo', 'Bienes y derechos de la empresa'), c(2, '1.1', 'ACTIVO CORRIENTE', 'Activo', 'Efectivo y equivalentes'),
  c(3, '1.1.1.01', 'Caja Moneda Nacional', 'Activo', 'Efectivo disponible en caja'), c(4, '1.1.3.01', 'Inventario de Mercaderías', 'Activo', 'Mercadería para la venta'),
  c(5, '2', 'PASIVO', 'Pasivo', 'Obligaciones de la empresa'), c(6, '2.1.1.01', 'Cuentas por Pagar Comerciales', 'Pasivo', 'Deudas con proveedores'),
  c(7, '3', 'PATRIMONIO', 'Patrimonio', 'Capital y resultados'), c(8, '3.1.1.01', 'Capital Social', 'Patrimonio', 'Aportes de los socios'),
  c(9, '4', 'INGRESOS', 'Ingresos', 'Ingresos por ventas'), c(10, '4.1.1.01', 'Ventas', 'Ingresos', 'Venta de mercaderías'),
  c(11, '5', 'GASTOS', 'Gastos', 'Gastos operativos y administrativos'),
];

export const asientos: Asiento[] = [
  { id: 1, fecha: '2026-12-01', glosa: 'Aporte inicial de capital', tipo: 'Apertura', sucursal: SUCURSALES[0], lineas: [{ codigo: '1.1.1.01', debe: 14000, haber: 0 }, { codigo: '1.1.3.01', debe: 4000, haber: 0 }, { codigo: '3.1.1.01', debe: 0, haber: 18000 }] },
  { id: 2, fecha: '2026-12-03', glosa: 'Compra de mercadería al contado', tipo: 'Compra', sucursal: SUCURSALES[0], lineas: [{ codigo: '1.1.3.01', debe: 10000, haber: 0 }, { codigo: '1.1.1.01', debe: 0, haber: 10000 }] },
  { id: 3, fecha: '2026-12-05', glosa: 'Venta de mercadería', tipo: 'Venta', sucursal: SUCURSALES[0], lineas: [{ codigo: '1.1.1.01', debe: 1080, haber: 0 }, { codigo: '4.1.1.01', debe: 0, haber: 1080 }] },
];

export const kardex: Movimiento[] = [
  { fecha: '2026-12-01', concepto: 'Inventario inicial', entrada: { cantidad: 200, costo: 20 } },
  { fecha: '2026-12-03', concepto: 'Compra', entrada: { cantidad: 400, costo: 25 } },
  { fecha: '2026-12-05', concepto: 'Venta', salida: 200 },
  { fecha: '2026-12-07', concepto: 'Venta', salida: 150 },
];
