import { Module } from '@nestjs/common';
import { LibroMayorService } from './libro-mayor.service';
import { LibroMayorController } from './libro-mayor.controller';

@Module({
  controllers: [LibroMayorController],
  providers: [LibroMayorService],
})
export class LibroMayorModule {}
