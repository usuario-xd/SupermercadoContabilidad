import { DataSource } from 'typeorm';
import { Producto } from './src/producto/entities/producto.entity';
import { Cliente } from './src/cliente/entities/cliente.entity';
import { Venta } from './src/venta/entities/venta.entity';
import { DetalleVenta } from './src/detalle-venta/entities/detalle-venta.entity';
import { Sucursale } from './src/sucursales/entities/sucursale.entity';
import { Usuario } from './src/usuarios/entities/usuario.entity';
import { Proveedor } from './src/proveedor/entities/proveedor.entity';
import { Inventario } from './src/inventario/entities/inventario.entity';
export default new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '',
  database: 'supermercado',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,

});