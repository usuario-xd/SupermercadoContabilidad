
import { DataSource } from 'typeorm';
import { PlanCuenta } from '../../plan-cuenta/entities/plan-cuenta.entity';

export async function seedPlanCuentas(dataSource: DataSource) {

  const cuentaRepository = dataSource.getRepository(PlanCuenta);

  const cuentas = [
  // 1. ACTIVO
  { Codigo: '1', Nombre: 'ACTIVO' },
  { Codigo: '1.1', Nombre: 'ACTIVO CORRIENTE' },
  { Codigo: '1.1.1', Nombre: 'ACTIVO DISPONIBLE' },
  { Codigo: '1.1.1.01', Nombre: 'CAJA MONEDA NACIONAL' },
  { Codigo: '1.1.1.02', Nombre: 'FONDO FIJO DE CAJA CHICA' },
  { Codigo: '1.1.1.03', Nombre: 'CAJA MONEDA EXTRANJERA' },
  { Codigo: '1.1.1.03.01', Nombre: 'Dólares Americanos' },
  { Codigo: '1.1.1.03.02', Nombre: 'Euros' },
  { Codigo: '1.1.1.04', Nombre: 'BANCO MONEDA NACIONAL' },
  { Codigo: '1.1.1.04.01', Nombre: 'Banco Mercantil Santa Cruz Mda. Nal. Cta. Cte. No 400-3020' },
  { Codigo: '1.1.1.05', Nombre: 'BANCOS MONEDA EXTRANJERA' },
  { Codigo: '1.1.1.05.01', Nombre: 'Banco Nacional de Bolivia Cta. Cte. Nº. 3001012' },
  { Codigo: '1.1.1.06', Nombre: 'DEPOSITOS DE CAJA DE AHORRO' },
  { Codigo: '1.1.1.07', Nombre: 'DEPOSITOS A PLAZO FIJO' },

  { Codigo: '1.1.2', Nombre: 'ACTIVO EXIGIBLE' },
  { Codigo: '1.1.2.01', Nombre: 'CUENTAS POR COBRAR' },
  { Codigo: '1.1.2.01.01', Nombre: 'Ana Vásquez' },
  { Codigo: '1.1.2.01.02', Nombre: 'Lourdes González' },
  { Codigo: '1.1.2.01.03', Nombre: 'Marina Guzmán' },
  { Codigo: '1.1.2.02', Nombre: 'DOCUMENTOS POR COBRAR' },
  { Codigo: '1.1.2.02.01', Nombre: 'Mary Doria Medina' },
  { Codigo: '1.1.2.02.02', Nombre: 'Hilda Rojo' },
  { Codigo: '1.1.2.03', Nombre: 'ANTICIPOS SOBRE SUELDOS' },
  { Codigo: '1.1.2.03.01', Nombre: 'Personal 1' },
  { Codigo: '1.1.2.03.02', Nombre: 'Personal 2' },
  { Codigo: '1.1.2.04', Nombre: 'PRESTAMOS AL PERSONAL' },
  { Codigo: '1.1.2.04.01', Nombre: 'Personal 1' },
  { Codigo: '1.1.2.04.02', Nombre: 'Personal 2' },
  { Codigo: '1.1.2.05', Nombre: 'DEUDORES CON CARGO DE CUENTA' },
  { Codigo: '1.1.2.05.01', Nombre: 'Personal 1' },
  { Codigo: '1.1.2.05.02', Nombre: 'Personal 2' },
  { Codigo: '1.1.2.06', Nombre: 'CREDITO FISCAL' },
  { Codigo: '1.1.2.07', Nombre: 'ANTICIPO PROVEEDORES' },
  { Codigo: '1.1.2.07.01', Nombre: 'Proveedor 1' },
  { Codigo: '1.1.2.07.02', Nombre: 'Proveedor 2' },
  { Codigo: '1.1.2.08', Nombre: 'ANTICIPO IMPUESTOS' },
  { Codigo: '1.1.2.09', Nombre: 'I.U.E. POR COMPENSAR' },
  { Codigo: '1.1.2.10', Nombre: 'IVA DIFERIDO' },

  { Codigo: '1.1.3', Nombre: 'ACTIVO REALIZABLE' },
  { Codigo: '1.1.3.01', Nombre: 'INVENTARIO INICIAL' },
  { Codigo: '1.1.3.02', Nombre: 'COMPRAS' },
  { Codigo: '1.1.3.03', Nombre: 'MERCADERIAS EN TRANSITO' },
  { Codigo: '1.1.3.04', Nombre: 'EXISTENCIA EN TIENDA' },
  { Codigo: '1.1.3.05', Nombre: 'MERCADERIAS EN MOSTRADOR' },

  { Codigo: '1.2', Nombre: 'ACTIVO NO CORRIENTE' },
  { Codigo: '1.2.1', Nombre: 'BIENES DE USO' },
  { Codigo: '1.2.1.01', Nombre: 'TERRENOS' },
  { Codigo: '1.2.1.02', Nombre: 'EDIFICIOS' },
  { Codigo: '1.2.1.03', Nombre: 'MUEBLES ENSERES (de oficina)' },
  { Codigo: '1.2.1.04', Nombre: 'VEHICULOS' },
  { Codigo: '1.2.1.05', Nombre: 'EQUIPOS DE COMPUTACION' },
  // Sugerencia para supermercado (puedes activar si tu ingeniero lo aprueba):
  // { Codigo: '1.2.1.06', Nombre: 'MAQUINARIA, GONDOLAS Y REFRIGERACION' },
  { Codigo: '1.2.2', Nombre: 'INVERSIONES' },
  { Codigo: '1.2.2.01', Nombre: 'COTES LTDA' },
  { Codigo: '1.2.2.02', Nombre: 'ELAPAS' },
  { Codigo: '1.2.2.03', Nombre: 'CESSA' },
  { Codigo: '1.2.3', Nombre: 'OTROS ACTIVOS' },
  { Codigo: '1.2.3.01', Nombre: 'ACTIVOS DIFERIDOS' },
  { Codigo: '1.2.3.01.01', Nombre: 'INVENTARIO DE MATERIAL DE ESCRITORIO' },
  { Codigo: '1.2.3.01.02', Nombre: 'SEGUROS PAGADOS POR ADELANTADO' },
  { Codigo: '1.2.3.01.03', Nombre: 'GASTOS DE ORGANIZACIÓN' },
  { Codigo: '1.2.3.01.04', Nombre: 'ALQUILERES PAGADOS POR ADELANTADO' },
  { Codigo: '1.2.3.01.05', Nombre: 'OPERACIONES PENDIENTES' },
  { Codigo: '1.2.3.01.06', Nombre: 'PROPAGANDA PAG. POR ADELANTADO' },
  { Codigo: '1.2.3.02', Nombre: 'ACTIVOS NO CORRIENTES MANTENIDOS PARA VENTA' },
  { Codigo: '1.2.3.02.01', Nombre: 'Equipo de Computación' },

  // 2. PASIVO
  { Codigo: '2', Nombre: 'PASIVO' },
  { Codigo: '2.1', Nombre: 'PASIVO CORRIENTE' },
  { Codigo: '2.1.1', Nombre: 'CUENTAS POR PAGAR MONEDA NACIONAL' },
  { Codigo: '2.1.1.01', Nombre: 'Comercial El Alto' },
  { Codigo: '2.1.2', Nombre: 'CUENTAS POR PAGAR MONEDA EXTRANJERA' },
  { Codigo: '2.1.2.01', Nombre: 'Detalle' },
  { Codigo: '2.1.3', Nombre: 'DOCUMENTOS POR PAGAR MONEDA NACIONAL' },
  { Codigo: '2.1.3.01', Nombre: 'Comercial el Apache' },
  { Codigo: '2.1.4', Nombre: 'DOCUMENTOS POR PAGAR MONEDA EXTRANJERA' },
  { Codigo: '2.1.4.01', Nombre: 'Banco Mercantil Santa Cruz' },
  { Codigo: '2.1.5', Nombre: 'OBLIGACIONES CON EL PERSONAL' },
  { Codigo: '2.1.5.01', Nombre: 'Sueldos y Salarios por Pagar' },
  { Codigo: '2.1.5.02', Nombre: 'Aguinaldos por pagar' },
  { Codigo: '2.1.6', Nombre: 'APORTES Y RETENCIONES POR PAGAR' },
  { Codigo: '2.1.6.01', Nombre: 'Caja Nacional de Salud' },
  { Codigo: '2.1.6.02', Nombre: 'Fondo Nacional de Vivienda Social' },
  { Codigo: '2.1.6.03', Nombre: 'Instituto de Formación y Capacitación Laboral' },
  { Codigo: '2.1.6.04', Nombre: 'A.F.P. (Administradora de Fondo de Pensiones)' },
  { Codigo: '2.1.7', Nombre: 'IMPUESTOS POR PAGAR' },
  { Codigo: '2.1.7.01', Nombre: 'RC-IVA a Dependientes' },
  { Codigo: '2.1.7.02', Nombre: 'RC-IVA a Terceros' },
  { Codigo: '2.1.7.03', Nombre: 'IVA a Terceros' },
  { Codigo: '2.1.7.04', Nombre: 'I.T. a Terceros' },
  { Codigo: '2.1.7.05', Nombre: 'I.U.E. a Terceros' },
  { Codigo: '2.1.7.06', Nombre: 'I.T. Acumulado por Pagar' },
  { Codigo: '2.1.8', Nombre: 'DEBITO FISCAL (IVA)' },
  { Codigo: '2.1.9', Nombre: 'OBLIGACIONES BANCARIAS A PAGAR' },
  { Codigo: '2.1.9.01', Nombre: 'Préstamos Hipotecarios' },
  { Codigo: '2.1.9.02', Nombre: 'Documentos Descontados' },
  { Codigo: '2.1.10', Nombre: 'OTROS ACREEDORES' },
  { Codigo: '2.1.10.01', Nombre: 'Empresa Telefónica (COTES LTDA.)' },
  { Codigo: '2.1.10.02', Nombre: 'Empresa Agua (ELAPAS)' },
  { Codigo: '2.1.10.03', Nombre: 'Empresa de Luz (CESSA)' },
  { Codigo: '2.1.10.04', Nombre: 'Transporte por pagar' },
  { Codigo: '2.1.11', Nombre: 'INGRESOS COBRADOS POR ADELANTADO' },
  { Codigo: '2.1.11.01', Nombre: 'Alquileres Cobrados por Adelantado' },
  { Codigo: '2.1.11.02', Nombre: 'Intereses Cobrados por Adelantado' },
  { Codigo: '2.1.11.03', Nombre: 'Anticipo Clientes' },

  { Codigo: '2.2', Nombre: 'PASIVO NO CORRIENTE' },
  { Codigo: '2.2.1', Nombre: 'OBLIGACIONES BANCARIAS' },
  { Codigo: '2.2.1.01', Nombre: 'Préstamos Hipotecarios' },

  { Codigo: '2.3', Nombre: 'PROVISIONES' },
  { Codigo: '2.3.1', Nombre: 'Provisión para cuentas Incobrables' },
  { Codigo: '2.3.2', Nombre: 'Provisión para Indemnizaciones' },
  { Codigo: '2.3.3', Nombre: 'Provisión para Aguinaldo' },

  { Codigo: '2.4', Nombre: 'OTROS' },
  { Codigo: '2.4.1', Nombre: 'Operaciones Pendientes' },

  { Codigo: '2.5', Nombre: 'DEPRECIACION ACUMULADA' },
  { Codigo: '2.5.1', Nombre: 'Depreciación Acumulada Edificio' },
  { Codigo: '2.5.2', Nombre: 'Depreciación Acumulada Muebles y Enseres' },
  { Codigo: '2.5.3', Nombre: 'Depreciación Acumulada Vehículo' },
  { Codigo: '2.5.4', Nombre: 'Depreciación Acumulada Equipo de Computación' },

  // 3. PATRIMONIO O CAPITAL CONTABLE
  { Codigo: '3', Nombre: 'PATRIMONIO O CAPITAL CONTABLE' },
  { Codigo: '3.1', Nombre: 'CAPITAL SOCIAL' },
  { Codigo: '3.2', Nombre: 'AJUSTE DE CAPITAL' },
  { Codigo: '3.3', Nombre: 'UTILIDADES RETENIDAS' },
  { Codigo: '3.4', Nombre: 'PERDIDAS ACUMULADAS' },
  { Codigo: '3.5', Nombre: 'UTILIDAD DE LA GESTION' },
  { Codigo: '3.6', Nombre: 'PERDIDA DE LA GESTION' },

  // 4. CUENTAS DE ORDEN
  { Codigo: '4', Nombre: 'CUENTAS DE ORDEN' },
  { Codigo: '4.1', Nombre: 'MERCADERIAS EN CONSIGNACION' },
  { Codigo: '4.2', Nombre: 'COMITENTES Y CONSIGNANTES' },

  // 5. CUENTAS DE INGRESOS (adaptadas a Supermercado)
  { Codigo: '5', Nombre: 'CUENTAS DE INGRESOS' },
  { Codigo: '5.1', Nombre: 'INGRESOS' },
  { Codigo: '5.1.1', Nombre: 'INGRESOS DE OPERACION' },
  { Codigo: '5.1.1.01', Nombre: 'VENTAS' },
  { Codigo: '5.1.1.01.01', Nombre: 'Abarrotes y Secos' },
  { Codigo: '5.1.1.01.02', Nombre: 'Bebidas y Licores' },
  { Codigo: '5.1.1.01.03', Nombre: 'Lácteos y Refrigerados' },
  { Codigo: '5.1.1.01.04', Nombre: 'Carnes, Pollo y Embutidos' },
  { Codigo: '5.1.1.01.05', Nombre: 'Frutas y Verduras' },
  { Codigo: '5.1.1.01.06', Nombre: 'Panadería y Repostería' },
  { Codigo: '5.1.1.01.07', Nombre: 'Limpieza y Hogar' },
  { Codigo: '5.1.1.01.08', Nombre: 'Higiene y Cuidado Personal' },
  { Codigo: '5.1.1.01.09', Nombre: 'Congelados' },
  { Codigo: '5.1.1.01.10', Nombre: 'Mascotas y Temporada' },

  { Codigo: '5.1.2', Nombre: 'OTROS INGRESOS' },
  { Codigo: '5.1.2.01', Nombre: 'DESCUENTO SOBRE COMPRAS' },
  { Codigo: '5.1.2.02', Nombre: 'DEVOLUCION Y BONIFICACIÓN SOBRE COMPRAS' },
  { Codigo: '5.1.2.03', Nombre: 'ALQUILERES PERCIBIDOS' },
  { Codigo: '5.1.2.04', Nombre: 'COMISIONES GANADAS' },
  { Codigo: '5.1.2.05', Nombre: 'INTERESES GANADOS' },
  { Codigo: '5.1.2.06', Nombre: 'AJUSTE POR INFLACION Y TENENCIA DE BIENES (HABER)' },
  { Codigo: '5.1.2.07', Nombre: 'DIFERENCIA DE CAMBIO M/N' },
  { Codigo: '5.1.2.08', Nombre: 'GANANCIA EN VENTA BIENES DE USOS' },

  // 6. EGRESOS
  { Codigo: '6', Nombre: 'EGRESOS' },
  { Codigo: '6.1', Nombre: 'COSTO MERCADERAS VENDIDAS' },
  { Codigo: '6.2', Nombre: 'DEVOLUCION Y BONIFICACION SOBRE VENTAS' },
  { Codigo: '6.3', Nombre: 'DESCUENTOS SOBRE VENTAS' },
  { Codigo: '6.4', Nombre: 'GASTOS DE OPERACION' },
  { Codigo: '6.4.1', Nombre: 'GASTOS ADMINISTRATIVOS Y DE VENTAS' },
  { Codigo: '6.4.1.01', Nombre: 'Aseo y Limpieza' },
  { Codigo: '6.4.1.02', Nombre: 'Comisiones a vendedores' },
  { Codigo: '6.4.1.03', Nombre: 'Donaciones y Obsequios' },
  { Codigo: '6.4.1.04', Nombre: 'Fletes sobre ventas' },
  { Codigo: '6.4.1.05', Nombre: 'Gastos de Empaque' },
  { Codigo: '6.4.1.06', Nombre: 'Material de escritorio y Fotocopias' },

  // Bloque parcial de la última imagen (conservado tal como viene en el escaneo)
  { Codigo: '6.4.3.11', Nombre: 'MULTA POR MORA TRIBUTOS FISCALES' },
  { Codigo: '6.4.3.11.01', Nombre: 'Multa por Deberes Formales' },
  { Codigo: '6.4.3.11.02', Nombre: 'Multa por Mora sobre Intereses' },
  { Codigo: '6.4.3.11.03', Nombre: 'Multa por Evasión' },
  { Codigo: '6.4.3.11.04', Nombre: 'Multa por Defraudación' },
  { Codigo: '6.4.3.12', Nombre: 'IMPUESTOS FISCALES E INDIRECTOS' },
  { Codigo: '6.4.3.12.01', Nombre: 'Impuesto a las Transacciones Anticipadas' },
  { Codigo: '6.4.3.12.02', Nombre: 'Pérdida en Compensación I.U.E.' },
  { Codigo: '6.4.3.12.03', Nombre: 'Retiros Personales' },
  { Codigo: '6.4.3.12.04', Nombre: 'Consumos Particulares' },
  { Codigo: '6.4.3.13', Nombre: 'TRANSPORTE' },
];

  for (const cuenta of cuentas) {

    const existe = await cuentaRepository.findOne({
      where: { Codigo: cuenta.Codigo },
    });

    if (!existe) {
      await cuentaRepository.save(cuenta);
    }
  }

  console.log('Plan de cuentas cargado correctamente');
}
