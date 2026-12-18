import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceComprobacionService } from './balance-comprobacion.service';
import { BalanceComprobacionController } from './balance-comprobacion.controller';
import { BalanceComprobacion } from './entities/balance-comprobacion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BalanceComprobacion])],
  controllers: [BalanceComprobacionController],
  providers: [BalanceComprobacionService],
})
export class BalanceComprobacionModule {}