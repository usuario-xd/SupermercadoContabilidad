import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VentaService } from './venta.service';
import { VentaController } from './venta.controller';
import { Venta } from './entities/venta.entity';
import { Inventario } from '../inventario/entities/inventario.entity';
import { Cliente } from '../cliente/entities/cliente.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Venta, Inventario, Cliente])],
  controllers: [VentaController],
  providers: [VentaService],
})
export class VentaModule {}
