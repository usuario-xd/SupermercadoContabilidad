export function esCajero(rol: string | null | undefined): boolean {
  return rol?.trim().toLocaleLowerCase() === 'cajero';
}

export function esAlmacenero(rol: string | null | undefined): boolean {
  return rol?.trim().toLocaleLowerCase() === 'almacenero';
}

export function esContador(rol: string | null | undefined): boolean {
  return rol?.trim().toLocaleLowerCase() === 'contador';
}

export function cajeroPuedeAcceder(method: string, path: string): boolean {
  const metodo = method.toUpperCase();
  const ruta = path.replace(/\/+$/, '') || '/';

  if (metodo === 'OPTIONS' || (metodo === 'GET' && ruta === '/auth/me')) {
    return true;
  }

  if (metodo === 'GET' && /^\/(?:venta|cliente|producto|inventario)(?:\/\d+)?$/.test(ruta)) {
    return true;
  }

  return metodo === 'POST' && /^\/(?:venta|cliente)$/.test(ruta);
}

export function almaceneroPuedeAcceder(method: string, path: string, body?: unknown): boolean {
  const metodo = method.toUpperCase();
  const ruta = path.replace(/\/+$/, '') || '/';

  if (metodo === 'OPTIONS' || (metodo === 'GET' && ruta === '/auth/me')) {
    return true;
  }

  if (metodo === 'GET' && /^\/(?:compra|inventario|producto|proveedor)(?:\/\d+)?$/.test(ruta)) {
    return true;
  }

  if (metodo === 'POST' && /^\/(?:compra|inventario|producto|proveedor)$/.test(ruta)) {
    return true;
  }

  if (metodo === 'PATCH' && /^\/(?:inventario|producto)\/\d+$/.test(ruta)) {
    return true;
  }

  if (metodo === 'PATCH' && /^\/proveedor\/\d+$/.test(ruta)) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
    const campos = Object.entries(body);
    return campos.length === 1
      && campos[0][0] === 'estado'
      && (campos[0][1] === 'Activo' || campos[0][1] === 'Inactivo');
  }

  return false;
}

export function contadorPuedeAcceder(method: string, path: string): boolean {
  const metodo = method.toUpperCase();
  const ruta = path.replace(/\/+$/, '') || '/';

  if (metodo === 'OPTIONS' || (metodo === 'GET' && ruta === '/auth/me')) {
    return true;
  }

  if (metodo === 'GET' && /^\/(?:producto|venta|compra|asiento-contable|plan-cuenta)(?:\/\d+)?$/.test(ruta)) {
    return true;
  }

  if (metodo === 'POST' && /^\/(?:asiento-contable|plan-cuenta)$/.test(ruta)) {
    return true;
  }

  return (metodo === 'PATCH' || metodo === 'DELETE') && /^\/plan-cuenta\/\d+$/.test(ruta);
}
