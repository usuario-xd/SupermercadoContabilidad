import { Test, TestingModule } from '@nestjs/testing';
import { PlanCuentaService } from './plan-cuenta.service';

describe('PlanCuentaService', () => {
  let service: PlanCuentaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlanCuentaService],
    }).compile();

    service = module.get<PlanCuentaService>(PlanCuentaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
