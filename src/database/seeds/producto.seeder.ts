import { DataSource } from 'typeorm';

import { Producto } from '../../producto/entities/producto.entity';

export async function seedProductoModulo(dataSource: DataSource) {
  const productorepository = dataSource.getRepository(Producto);

  const productos = [
    { codigo: 'PROD001', nombre: 'Arroz', categoria: 'Granos', precio: '12.50', estado: 'No disponible', fechaVencimiento: '2027-06-15', fechaIngreso: '2026-12-18' },
    { codigo: 'PROD002', nombre: 'Azúcar', categoria: 'Endulzantes', precio: '8.00', estado: 'No disponible', fechaVencimiento: '2027-08-20', fechaIngreso: '2026-12-20' },
    { codigo: 'PROD003', nombre: 'Aceite vegetal', categoria: 'Aceites', precio: '18.50', estado: 'No disponible', fechaVencimiento: '2027-04-10', fechaIngreso: '2026-12-22' },
    { codigo: 'PROD004', nombre: 'Harina de trigo', categoria: 'Granos', precio: '9.50', estado: 'No disponible', fechaVencimiento: '2027-09-12', fechaIngreso: '2026-12-24' },
    { codigo: 'PROD005', nombre: 'Leche entera', categoria: 'Lácteos', precio: '7.50', estado: 'No disponible', fechaVencimiento: '2027-01-15', fechaIngreso: '2026-12-18' },
    { codigo: 'PROD006', nombre: 'Yogur natural', categoria: 'Lácteos', precio: '10.00', estado: 'No disponible', fechaVencimiento: '2027-01-10', fechaIngreso: '2026-12-18' },
    { codigo: 'PROD007', nombre: 'Fideos', categoria: 'Pastas', precio: '6.50', estado: 'No disponible', fechaVencimiento: '2027-07-25', fechaIngreso: '2026-12-26' },
    { codigo: 'PROD008', nombre: 'Sal', categoria: 'Condimentos', precio: '3.50', estado: 'No disponible', fechaVencimiento: '2028-12-30', fechaIngreso: '2026-12-28' },
    { codigo: 'PROD009', nombre: 'Café molido', categoria: 'Bebidas', precio: '25.00', estado: 'No disponible', fechaVencimiento: '2027-11-18', fechaIngreso: '2026-12-30' },
    { codigo: 'PROD010', nombre: 'Galletas', categoria: 'Snacks', precio: '5.00', estado: 'No disponible', fechaVencimiento: '2027-05-22', fechaIngreso: '2027-01-02' },
    { codigo: 'PROD011', nombre: 'Atún enlatado', categoria: 'Enlatados', precio: '14.00', estado: 'No disponible', fechaVencimiento: '2028-03-15', fechaIngreso: '2027-01-04' },
    { codigo: 'PROD012', nombre: 'Sardinas', categoria: 'Enlatados', precio: '11.50', estado: 'No disponible', fechaVencimiento: '2028-05-20', fechaIngreso: '2027-01-06' },
    { codigo: 'PROD013', nombre: 'Jugo de naranja', categoria: 'Bebidas', precio: '9.00', estado:'No disponible', fechaVencimiento: '2027-09-10', fechaIngreso: '2027-01-08' },
    { codigo: 'PROD014', nombre: 'Cereal', categoria: 'Desayuno', precio: '13.50', estado: 'No disponible', fechaVencimiento: '2027-12-05', fechaIngreso: '2027-01-10' },
    { codigo: 'PROD015', nombre: 'Mermelada', categoria: 'Conservas', precio: '7.00', estado: 'No disponible', fechaVencimiento: '2028-01-15', fechaIngreso: '2027-01-12' },
    { codigo: 'PROD016', nombre: 'Queso rallado', categoria: 'Lácteos', precio: '16.00', estado: 'No disponible', fechaVencimiento: '2027-07-20', fechaIngreso: '2027-01-14' },
    { codigo: 'PROD017', nombre: 'Papel higiénico', categoria: 'Higiene', precio: '12.00', estado: 'No disponible', fechaVencimiento: '2027-12-31', fechaIngreso: '2027-01-16' },
    { codigo: 'PROD018', nombre: 'Lavandina', categoria: 'Limpieza', precio: '8.50', estado: 'No disponible', fechaVencimiento: '2028-12-31', fechaIngreso: '2027-01-18' },
    { codigo: 'PROD019', nombre: 'Lentejas', categoria: 'Granos', precio: '13.00', estado: 'No disponible', fechaVencimiento: '2027-12-05', fechaIngreso: '2027-01-20' },
    { codigo: 'PROD020', nombre: 'Mayonesa', categoria: 'Aderezos', precio: '15.00', estado: 'No disponible', fechaVencimiento: '2027-06-30', fechaIngreso: '2027-01-22' },
  ];

  for (const producto of productos) {
    const existe = await productorepository.findOne({
      where: { codigo: producto.codigo },
    });

    if (!existe) {
      await productorepository.save(producto);
    }
  }

  console.log('Productos subidos correctamente');
}
