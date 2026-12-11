import { Module } from '@nestjs/common';
import { DetalleAsientoService } from './detalle-asiento.service';
import { DetalleAsientoController } from './detalle-asiento.controller';

@Module({
  controllers: [DetalleAsientoController],
  providers: [DetalleAsientoService],
})
export class DetalleAsientoModule {}
