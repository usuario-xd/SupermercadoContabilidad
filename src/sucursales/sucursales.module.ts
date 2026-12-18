import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SucursalesService } from './sucursales.service';
import { SucursalesController } from './sucursales.controller';
import { Sucursale } from './entities/sucursale.entity'; // revisa el nombre exacto de tu entidad y archivo

@Module({
  imports: [TypeOrmModule.forFeature([Sucursale])],
  controllers: [SucursalesController],
  providers: [SucursalesService],
})
export class SucursalesModule {}