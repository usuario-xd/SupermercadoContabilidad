import { DataSource } from 'typeorm';
import { Inventario } from '../../inventario/entities/inventario.entity';
import { Producto } from '../../producto/entities/producto.entity';

export async function seedInventarios(dataSource: DataSource) {
  
    const inventarioRepository = dataSource.getRepository(Inventario);

    const inventarios = [
        {id: 1, stock: 100, Precio: '10.00', stockMinimo: 20, idusuario: null, idProducto: 1},
        {id: 2, stock: 50, Precio: '5.00', stockMinimo: 10, idusuario: null, idProducto: 1},
        {id: 3, stock: 200, Precio: '15.00', stockMinimo: 30, idusuario: null, idProducto: 1},
        {id: 4, stock: 75, Precio: '7.50', stockMinimo: 15, idusuario: null, idProducto: 1}
    ];

  for (const inventario of inventarios) {
    const existe = await inventarioRepository.findOne({
      where: { id: inventario.id },
    });

    if (!existe) {
      await inventarioRepository.save(inventario);
    }
  }

  console.log('Inventarios cargados correctamente');
}