import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LibroDiarioService } from './libro-diario.service';
import { LibroDiarioController } from './libro-diario.controller';
import { LibroDiario } from './entities/libro-diario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LibroDiario])],
  controllers: [LibroDiarioController],
  providers: [LibroDiarioService],
})
export class LibroDiarioModule {}