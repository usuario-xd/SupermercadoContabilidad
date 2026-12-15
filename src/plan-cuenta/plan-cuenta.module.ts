import { Module } from '@nestjs/common';
import { PlanCuentaService } from './plan-cuenta.service';
import { PlanCuentaController } from './plan-cuenta.controller';

@Module({
  controllers: [PlanCuentaController],
  providers: [PlanCuentaService],
})
export class PlanCuentaModule {}
