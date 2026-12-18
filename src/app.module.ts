
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { UsuariosModule } from './usuarios/usuarios.module';
import { InventarioModule } from './inventario/inventario.module';
import { ProductoModule } from './producto/producto.module';
import { ProveedorModule } from './proveedor/proveedor.module';
import { DetalleVentaModule } from './detalle-venta/detalle-venta.module';
import { VentaModule } from './venta/venta.module';
import { ClienteModule } from './cliente/cliente.module';
import { SucursalesModule } from './sucursales/sucursales.module';
import { AsientoContableModule } from './asiento-contable/asiento-contable.module';
import { PlanCuentaModule } from './plan-cuenta/plan-cuenta.module';
import { LibroMayorModule } from './libro-mayor/libro-mayor.module';
import { EstadoFinancieroModule } from './estado-financiero/estado-financiero.module';
import { BalanceComprobacionModule } from './balance-comprobacion/balance-comprobacion.module';
import { LibroDiarioModule } from './libro-diario/libro-diario.module';
import { FacturasModule } from './facturas/facturas.module';
import { CompraModule } from './compra/compra.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),

    AuthModule,
    UsuariosModule,
    InventarioModule,
    ProductoModule,
    ProveedorModule,
    DetalleVentaModule,
    VentaModule,
    ClienteModule,
    SucursalesModule,
    AsientoContableModule,
    PlanCuentaModule,
    LibroMayorModule,
    EstadoFinancieroModule,
    BalanceComprobacionModule,
    LibroDiarioModule,
    FacturasModule,
    CompraModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
