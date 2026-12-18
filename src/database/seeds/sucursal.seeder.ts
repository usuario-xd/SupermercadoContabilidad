
import { DataSource } from 'typeorm';

// 1. Importar la entidad correspondiente
import { Sucursale } from '../../sucursales/entities/sucursale.entity';

export async function seedSucursalModulo(dataSource: DataSource) {

  // 2. Obtener el repositorio de la entidad
  const sucursalerepository = dataSource.getRepository(Sucursale);

  // 3. Definir los datos que deseas insertar
  const sucursales = [
    { id: 1, ubicacion: 'Sucursal1-Av.Central', tamaño: 'Grande' },
    { id: 2, ubicacion: 'Sucursal2-Av.Americas', tamaño: 'Mediana' }
  ];

  // 4. Recorrer los registros
  for (const sucursale of sucursales) {

    // 5. Comprobar si el registro ya existe
    const existe = await sucursalerepository.findOne({
      where: {
        ubicacion: sucursale.ubicacion,
      },
    });

    // 6. Insertar solamente si no existe
    if (!existe) {
      await sucursalerepository.save(sucursale);
    }
  }

  console.log('Sucursales subidos correctamente');
}
