import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AsientoContableService } from './asiento-contable.service';
import { AsientoContableController } from './asiento-contable.controller';
import { AsientoContable } from './entities/asiento-contable.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AsientoContable])],
  controllers: [AsientoContableController],
  providers: [AsientoContableService],
})
export class AsientoContableModule {}