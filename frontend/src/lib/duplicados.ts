import type { Cliente, Cuenta, Producto, Proveedor } from '../data/types';

/** Un dato que no puede repetirse entre registros. `campo` es donde se muestra la advertencia. */
export interface Regla<T> {
  campo: keyof T & string;
  aviso: string;
  valor: (item: T) => string;
}
export type Avisos<T> = Partial<Record<keyof T & string, string>>;

/** Ignora mayúsculas, tildes y espacios de más: "  josé  PÉREZ" equivale a "Jose Perez". */
const texto = (v: string) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
/** Para CI, NIT y teléfonos: ignora también guiones, puntos y espacios. */
const numeroDoc = (v: string) => texto(v).replace(/[^a-z0-9]/g, '');

export function buscarRepetidos<T extends { id: number }>(
  item: T, existentes: T[], reglas: Regla<T>[], describir: (item: T) => string,
): Avisos<T> {
  const avisos: Avisos<T> = {};
  for (const regla of reglas) {
    const valor = regla.valor(item);
    if (!valor) continue; // los datos opcionales vacíos no cuentan como repetidos
    const otro = existentes.find((x) => x.id !== item.id && regla.valor(x) === valor);
    if (otro) avisos[regla.campo] ??= `${regla.aviso} (${describir(otro)}).`;
  }
  return avisos;
}

/** Registros ya guardados que comparten un dato que debería ser único. */
export function repetidosGuardados<T extends { id: number }>(
  datos: T[], reglas: Regla<T>[], describir: (item: T) => string,
): string[] {
  return reglas.flatMap((regla) => {
    const grupos = new Map<string, T[]>();
    for (const item of datos) {
      const valor = regla.valor(item);
      if (valor) grupos.set(valor, [...(grupos.get(valor) ?? []), item]);
    }
    return [...grupos.values()].filter((g) => g.length > 1)
      .map((g) => `${regla.aviso}: ${g.map((x) => `${describir(x)} (n.º ${x.id})`).join(', ')}`);
  });
}

export const nombreCompleto = (x: { nombre: string; apellido: string }) => `${x.nombre} ${x.apellido}`.trim();

export const reglasCliente: Regla<Cliente>[] = [
  { campo: 'apellido', aviso: 'Este nombre completo ya está registrado', valor: (c) => texto(nombreCompleto(c)) },
  { campo: 'ci', aviso: 'Este carnet ya está registrado', valor: (c) => numeroDoc(c.ci) },
  { campo: 'referencia', aviso: 'Este teléfono ya está registrado', valor: (c) => numeroDoc(c.referencia) },
  { campo: 'correo', aviso: 'Este correo ya está registrado', valor: (c) => texto(c.correo) },
];

export const reglasProveedor: Regla<Proveedor>[] = [
  { campo: 'nit', aviso: 'Este NIT ya está registrado', valor: (p) => numeroDoc(p.nit) },
  { campo: 'apellido', aviso: 'Este nombre completo ya está registrado', valor: (p) => texto(nombreCompleto(p)) },
  { campo: 'telefono', aviso: 'Este teléfono ya está registrado', valor: (p) => numeroDoc(p.telefono) },
  { campo: 'correo', aviso: 'Este correo ya está registrado', valor: (p) => texto(p.correo) },
];

export const reglasProducto: Regla<Producto>[] = [
  { campo: 'codigo', aviso: 'Este código ya está registrado', valor: (p) => texto(p.codigo) },
  { campo: 'nombre', aviso: 'Este nombre de producto ya está registrado', valor: (p) => texto(p.nombre) },
];

// El nombre sí puede repetirse: el plan de cuentas usa el mismo en ramas distintas.
export const reglasCuenta: Regla<Cuenta>[] = [
  { campo: 'codigo', aviso: 'Este código de cuenta ya está registrado', valor: (c) => texto(c.codigo) },
];

export interface DatosUsuario { id: number; nombre: string; Ci: string; Celular: string; email: string }
export const reglasUsuario: Regla<DatosUsuario>[] = [
  { campo: 'nombre', aviso: 'Este nombre ya está registrado', valor: (u) => texto(u.nombre) },
  { campo: 'Ci', aviso: 'Este carnet ya está registrado', valor: (u) => numeroDoc(u.Ci) },
  { campo: 'Celular', aviso: 'Este celular ya está registrado', valor: (u) => numeroDoc(u.Celular) },
  { campo: 'email', aviso: 'Este correo ya está registrado', valor: (u) => texto(u.email) },
];
