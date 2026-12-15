import { Module } from '@nestjs/common';
import { BalanceComprobacionService } from './balance-comprobacion.service';
import { BalanceComprobacionController } from './balance-comprobacion.controller';

@Module({
  controllers: [BalanceComprobacionController],
  providers: [BalanceComprobacionService],
})
export class BalanceComprobacionModule {}
