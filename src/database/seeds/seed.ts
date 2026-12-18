import AppDataSource from '../../../data-source';
import { seedPlanCuentas } from './plan-cuenta.seeder';
import { seedUsuarios } from './usuarios.seeder';
import { seedSucursalModulo } from './sucursal.seeder';
import { seedProductoModulo } from './producto.seeder';
import { seedInventarios } from './inventario.seeder';
import { seedProveedores } from './proveedor.sedeer';

async function runSeeds() {
  try {
    await AppDataSource.initialize();
    console.log('Conectado a MySQL');
    await seedUsuarios(AppDataSource);
    await seedSucursalModulo(AppDataSource);
    //await seedProductoModulo(AppDataSource);
    await seedInventarios(AppDataSource);
    await seedProveedores (AppDataSource);
    await seedPlanCuentas(AppDataSource);

    console.log('Todos los seeders ejecutados correctamente');
  } catch (error) {
    console.error('Error ejecutando los seeders:', error);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

runSeeds();
