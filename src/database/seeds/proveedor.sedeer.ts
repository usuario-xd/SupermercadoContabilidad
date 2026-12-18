import { DataSource } from "typeorm";
import { Proveedor } from "../../proveedor/entities/proveedor.entity";

export async function seedProveedores(dataSource: DataSource) {

  const proveedorRepository = dataSource.getRepository(Proveedor);

    const proveedores = [
        { id: 1, nombre: 'Berkshire', apellido: 'Hathaway', telefono: '123456789', Correo: 'cocacolaberkshire@gmail.com', Nit: '6325896541', Producto_que_provee: 'Proveedor de Coca Cola', estado: 'Activo' },
        { id: 2, nombre: 'PepsiCo', apellido: 'Inc.', telefono: '987654321', Correo: 'pepsico@gmail.com', Nit: '987654321', Producto_que_provee: 'Proveedor de Pepsi', estado: 'Activo' },
        { id: 3, nombre: 'Nestlé', apellido: 'S.A.', telefono: '456789123', Correo: 'nestle@gmail.com', Nit: '456789123', Producto_que_provee: 'Proveedor de Nestlé', estado: 'Activo' },
        { id: 4, nombre: 'Unilever', apellido: 'PLC', telefono: '789123456', Correo: 'unilever@gmail.com', Nit: '789123456', Producto_que_provee: 'Proveedor de Unilever', estado: 'Activo' }
    ];

    for (const proveedor of proveedores) {

        const existe = await proveedorRepository.findOne({
            where: { Correo: proveedor.Correo },
        });

    if (!existe) {
      await proveedorRepository.save(proveedor);
    }
  }

  console.log('Proveedores cargados correctamente');
}

