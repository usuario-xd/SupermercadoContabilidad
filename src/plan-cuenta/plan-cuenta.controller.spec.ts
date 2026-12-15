import { Test, TestingModule } from '@nestjs/testing';
import { PlanCuentaController } from './plan-cuenta.controller';
import { PlanCuentaService } from './plan-cuenta.service';

describe('PlanCuentaController', () => {
  let controller: PlanCuentaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlanCuentaController],
      providers: [PlanCuentaService],
    }).compile();

    controller = module.get<PlanCuentaController>(PlanCuentaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
