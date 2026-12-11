import { Test, TestingModule } from '@nestjs/testing';
import { BalanceComprobacionController } from './balance-comprobacion.controller';
import { BalanceComprobacionService } from './balance-comprobacion.service';

describe('BalanceComprobacionController', () => {
  let controller: BalanceComprobacionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BalanceComprobacionController],
      providers: [BalanceComprobacionService],
    }).compile();

    controller = module.get<BalanceComprobacionController>(BalanceComprobacionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
