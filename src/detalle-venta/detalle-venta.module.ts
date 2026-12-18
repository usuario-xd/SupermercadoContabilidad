import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetalleVentaService } from './detalle-venta.service';
import { DetalleVentaController } from './detalle-venta.controller';
import { DetalleVenta } from './entities/detalle-venta.entity';
import { Inventario } from '../inventario/entities/inventario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DetalleVenta, Inventario])],
  controllers: [DetalleVentaController],
  providers: [DetalleVentaService],
})
export class DetalleVentaModule {}
