export function esCajero(rol: string | null | undefined): boolean {
  return rol?.trim().toLocaleLowerCase() === 'cajero';
}

export function esAlmacenero(rol: string | null | undefined): boolean {
  return rol?.trim().toLocaleLowerCase() === 'almacenero';
}

export function esContador(rol: string | null | undefined): boolean {
  return rol?.trim().toLocaleLowerCase() === 'contador';
}

export function rolPuedeVerRuta(rol: string | null | undefined, path: string): boolean {
  if (esCajero(rol)) {
    return path === '/ventas'
      || path === '/ventas/nueva'
      || /^\/ventas\/\d+$/.test(path)
      || path === '/clientes'
      || path === '/inventario'
      || path === '/productos';
  }
  if (esAlmacenero(rol)) {
    return path === '/compras'
      || path === '/compras/nueva'
      || /^\/compras\/\d+$/.test(path)
      || path === '/inventario'
      || path === '/productos'
      || path === '/proveedores';
  }
  if (esContador(rol)) {
    return [
      '/kardex',
      '/plan-cuentas',
      '/comprobantes',
      '/libro-diario',
      '/libro-mayor',
      '/estados-financieros',
      '/cuentas-por-cobrar',
      '/cuentas-por-pagar',
    ].includes(path);
  }
  return true;
}

export function rutaInicial(rol: string | null | undefined): string {
  if (esCajero(rol)) return '/ventas';
  if (esAlmacenero(rol)) return '/compras';
  if (esContador(rol)) return '/kardex';
  return '/';
}
