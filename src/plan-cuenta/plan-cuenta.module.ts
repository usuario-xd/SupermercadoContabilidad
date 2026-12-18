import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlanCuentaService } from './plan-cuenta.service';
import { PlanCuentaController } from './plan-cuenta.controller';
import { PlanCuenta } from './entities/plan-cuenta.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PlanCuenta])],
  controllers: [PlanCuentaController],
  providers: [PlanCuentaService],
})
export class PlanCuentaModule {}