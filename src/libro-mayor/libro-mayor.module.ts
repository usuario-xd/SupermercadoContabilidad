import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LibroMayorService } from './libro-mayor.service';
import { LibroMayorController } from './libro-mayor.controller';
import { LibroMayor } from './entities/libro-mayor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LibroMayor])],
  controllers: [LibroMayorController],
  providers: [LibroMayorService],
})
export class LibroMayorModule {}