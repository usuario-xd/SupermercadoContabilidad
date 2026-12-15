import { Module } from '@nestjs/common';
import { EstadoFinancieroService } from './estado-financiero.service';
import { EstadoFinancieroController } from './estado-financiero.controller';

@Module({
  controllers: [EstadoFinancieroController],
  providers: [EstadoFinancieroService],
})
export class EstadoFinancieroModule {}
