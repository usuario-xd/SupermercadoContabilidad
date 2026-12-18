import 'dotenv/config';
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
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});