import { Test, TestingModule } from '@nestjs/testing';
import { BalanceComprobacionService } from './balance-comprobacion.service';

describe('BalanceComprobacionService', () => {
  let service: BalanceComprobacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BalanceComprobacionService],
    }).compile();

    service = module.get<BalanceComprobacionService>(BalanceComprobacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
