import {
  almaceneroPuedeAcceder,
  cajeroPuedeAcceder,
  contadorPuedeAcceder,
  esAlmacenero,
  esCajero,
  esContador,
} from './role-access';

describe('role access policy', () => {
  it('recognizes the cashier role without case sensitivity or surrounding spaces', () => {
    expect(esCajero(' Cajero ')).toBe(true);
    expect(esCajero('Administrador')).toBe(false);
  });

  it.each([
    ['GET', '/venta'],
    ['GET', '/venta/12'],
    ['POST', '/venta'],
    ['GET', '/cliente'],
    ['POST', '/cliente'],
    ['GET', '/producto'],
    ['GET', '/inventario'],
    ['GET', '/auth/me'],
  ])('allows %s %s', (method, path) => {
    expect(cajeroPuedeAcceder(method, path)).toBe(true);
  });

  it.each([
    ['PATCH', '/venta/12'],
    ['DELETE', '/cliente/12'],
    ['POST', '/producto'],
    ['POST', '/inventario'],
    ['GET', '/compra'],
    ['GET', '/usuarios'],
  ])('denies %s %s', (method, path) => {
    expect(cajeroPuedeAcceder(method, path)).toBe(false);
  });

  it('recognizes the warehouse role without case sensitivity or surrounding spaces', () => {
    expect(esAlmacenero(' Almacenero ')).toBe(true);
    expect(esAlmacenero('Cajero')).toBe(false);
  });

  it.each([
    ['GET', '/compra'],
    ['GET', '/compra/12'],
    ['POST', '/compra'],
    ['GET', '/inventario'],
    ['GET', '/inventario/12'],
    ['POST', '/inventario'],
    ['PATCH', '/inventario/12'],
    ['GET', '/producto'],
    ['GET', '/producto/12'],
    ['GET', '/proveedor'],
    ['GET', '/proveedor/12'],
    ['POST', '/producto'],
    ['PATCH', '/producto/12'],
    ['POST', '/proveedor'],
  ])('allows warehouse role %s %s', (method, path) => {
    expect(almaceneroPuedeAcceder(method, path)).toBe(true);
  });

  it('allows warehouse role to change only a supplier status', () => {
    expect(almaceneroPuedeAcceder('PATCH', '/proveedor/12', { estado: 'Inactivo' })).toBe(true);
    expect(almaceneroPuedeAcceder('PATCH', '/proveedor/12', { estado: 'Activo' })).toBe(true);
    expect(almaceneroPuedeAcceder('PATCH', '/proveedor/12', { estado: 'Suspendido' })).toBe(false);
    expect(almaceneroPuedeAcceder('PATCH', '/proveedor/12', { nombre: 'Otro' })).toBe(false);
    expect(almaceneroPuedeAcceder('PATCH', '/proveedor/12', { estado: 'Inactivo', nombre: 'Otro' })).toBe(false);
  });

  it.each([
    ['PATCH', '/compra/12'],
    ['DELETE', '/compra/12'],
    ['DELETE', '/inventario/12'],
    ['DELETE', '/producto/12'],
    ['GET', '/venta'],
    ['GET', '/usuarios'],
  ])('denies warehouse role %s %s', (method, path) => {
    expect(almaceneroPuedeAcceder(method, path)).toBe(false);
  });

  it('recognizes the accountant role without case sensitivity or surrounding spaces', () => {
    expect(esContador(' Contador ')).toBe(true);
    expect(esContador('Almacenero')).toBe(false);
  });

  it.each([
    ['GET', '/producto'],
    ['GET', '/venta'],
    ['GET', '/compra'],
    ['GET', '/asiento-contable'],
    ['GET', '/asiento-contable/12'],
    ['POST', '/asiento-contable'],
    ['GET', '/plan-cuenta'],
    ['GET', '/plan-cuenta/12'],
    ['POST', '/plan-cuenta'],
    ['PATCH', '/plan-cuenta/12'],
    ['DELETE', '/plan-cuenta/12'],
  ])('allows accountant role %s %s', (method, path) => {
    expect(contadorPuedeAcceder(method, path)).toBe(true);
  });

  it.each([
    ['POST', '/venta'],
    ['PATCH', '/venta/12'],
    ['POST', '/compra'],
    ['PATCH', '/asiento-contable/12'],
    ['DELETE', '/asiento-contable/12'],
    ['GET', '/cliente'],
    ['GET', '/inventario'],
    ['GET', '/usuarios'],
  ])('denies accountant role %s %s', (method, path) => {
    expect(contadorPuedeAcceder(method, path)).toBe(false);
  });
});
