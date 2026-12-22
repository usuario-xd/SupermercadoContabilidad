export interface Producto { id: number; codigo: string; nombre: string; categoria: string; precio: number; costo?: number; stock: number; stockMinimo: number; estado: string; fechaVencimiento: string; fechaIngreso: string; proveedorId: number; proveedor: string }
export interface Cliente { id: number; nombre: string; apellido: string; ci: string; referencia: string; correo: string; credito: number; fechaNacimiento: string }
export interface Proveedor { id: number; nit: string; nombre: string; apellido: string; telefono: string; correo: string; producto_que_provee: string; estado: string }
export interface Cuenta { id: number; codigo: string; nombre: string }
export interface RegistroInventario { id: number; productoId: number; codigo: string; nombre: string; stock: number; stockMinimo: number; precio: number }
export interface Item { productoId: number; codigo: string; nombre: string; cantidad: number; precio: number }
/** Venta o compra: `tercero` es el cliente o el proveedor. */
export interface Operacion {
  id: number; fecha: string; tercero: string; terceroId?: number; sucursal: string; tipo: 'Contado' | 'QR' | 'Crédito';
  items: Item[]; descuento: number; total: number; pagado: number; recibido: number;
  estado: 'Completado' | 'Anulado'; observaciones: string; vendedor: string;
}
export interface Linea { codigo: string; debe: number; haber: number }
export interface Asiento { id: number; fecha: string; glosa: string; tipo: string; sucursal: string; lineas: Linea[] }
export interface Movimiento { fecha: string; concepto: string; entrada?: { cantidad: number; costo: number }; salida?: number }
