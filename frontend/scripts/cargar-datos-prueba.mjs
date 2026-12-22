// Carga productos y clientes de prueba usando el API del backend (no modifica el backend).
// Uso: node scripts/cargar-datos-prueba.mjs [email] [contraseña]
// Requiere el backend en marcha (http://localhost:3000) y los usuarios cargados con `npm run seed`.
const BASE = process.env.API_URL ?? 'http://localhost:3000';
const email = process.argv[2] ?? 'agustinadministrador@gmail.com';
const password = process.argv[3] ?? 'agustinadministrador123';

const hoy = new Date().toISOString().slice(0, 10);
const en = (meses) => { const d = new Date(); d.setMonth(d.getMonth() + meses); return d.toISOString().slice(0, 10); };

const productos = [
  ['PRU001', 'Arroz 1 kg', 'Alimentos', 12.5, 80, 20],
  ['PRU002', 'Azúcar 1 kg', 'Alimentos', 8, 60, 15],
  ['PRU003', 'Aceite vegetal 1 L', 'Alimentos', 18.5, 45, 10],
  ['PRU004', 'Fideos 500 g', 'Alimentos', 6.5, 70, 15],
  ['PRU005', 'Leche entera 1 L', 'Lácteos', 7.5, 50, 12],
  ['PRU006', 'Yogur natural 1 L', 'Lácteos', 10, 30, 10],
  ['PRU007', 'Queso fresco 500 g', 'Lácteos', 22, 8, 10],
  ['PRU008', 'Gaseosa 2 L', 'Bebidas', 11, 60, 15],
  ['PRU009', 'Jugo de naranja 1 L', 'Bebidas', 9, 40, 10],
  ['PRU010', 'Agua mineral 2 L', 'Bebidas', 6, 90, 20],
  ['PRU011', 'Galletas de vainilla', 'Snacks', 5, 100, 25],
  ['PRU012', 'Papas fritas 150 g', 'Snacks', 9.5, 5, 12],
  ['PRU013', 'Detergente 1 kg', 'Limpieza', 24, 35, 8],
  ['PRU014', 'Lavandina 1 L', 'Limpieza', 8.5, 40, 10],
  ['PRU015', 'Papel higiénico x4', 'Higiene', 12, 55, 15],
  ['PRU016', 'Jabón de tocador', 'Higiene', 4.5, 75, 20],
].map(([codigo, nombre, categoria, precio, stock, stockMinimo]) => ({
  codigo, nombre, categoria, precio: precio.toFixed(2), stock, stockMinimo,
  estado: 'Disponible', fechaVencimiento: en(8), fechaIngreso: hoy,
}));

const clientes = [
  ['Carlos', 'Mamani', '4521369', 70123456, 'carlos.mamani@example.com', 500],
  ['Lucía', 'Quispe', '5873214', 71234567, 'lucia.quispe@example.com', 300],
  ['Roberto', 'Flores', '6120987', 72345678, 'roberto.flores@example.com', 0],
].map(([Nombre, Apellido, Ci, NumeroReferecnia, Correo, Credito]) => ({
  Nombre, Apellido, Ci, NumeroReferecnia, Correo, Credito, FechaNacimineto: '1995-05-10',
}));

async function llamar(ruta, metodo, cuerpo, cookie) {
  const r = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  if (!r.ok) throw new Error(`${metodo} ${ruta} → ${r.status} ${await r.text()}`);
  return r;
}

const login = await llamar('/auth/login', 'POST', { email, password });
const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

const existentes = async (ruta) => (await (await llamar(ruta, 'GET', null, cookie)).json());
const cods = new Set((await existentes('/producto')).map((p) => p.codigo));
const cis = new Set((await existentes('/cliente')).map((c) => c.Ci));

// Cada producto queda asignado a un proveedor (según su categoría); sin proveedor no se puede comprar.
const proveedores = await existentes('/proveedor');
const categorias = [...new Set(productos.map((p) => p.categoria))];
const proveedorDe = (p) => proveedores[categorias.indexOf(p.categoria) % proveedores.length];

let np = 0, nc = 0;
for (const p of productos) if (!cods.has(p.codigo)) {
  const proveedor = proveedorDe(p);
  await llamar('/producto', 'POST', { ...p, ...(proveedor ? { Proveedor: { id: proveedor.id } } : {}) }, cookie);
  np++;
}
for (const c of clientes) if (!cis.has(c.Ci)) { await llamar('/cliente', 'POST', c, cookie); nc++; }
console.log(`Listo: ${np} productos y ${nc} clientes nuevos (los ya existentes se omiten).`);
