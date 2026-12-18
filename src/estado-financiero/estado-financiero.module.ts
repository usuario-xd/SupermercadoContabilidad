import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstadoFinancieroService } from './estado-financiero.service';
import { EstadoFinancieroController } from './estado-financiero.controller';
import { EstadoFinanciero } from './entities/estado-financiero.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EstadoFinanciero])],
  controllers: [EstadoFinancieroController],
  providers: [EstadoFinancieroService],
})
export class EstadoFinancieroModule {}