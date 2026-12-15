import { Module } from '@nestjs/common';
import { LibroDiarioService } from './libro-diario.service';
import { LibroDiarioController } from './libro-diario.controller';

@Module({
  controllers: [LibroDiarioController],
  providers: [LibroDiarioService],
})
export class LibroDiarioModule {}
