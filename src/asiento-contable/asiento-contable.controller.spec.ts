import { Test, TestingModule } from '@nestjs/testing';
import { AsientoContableController } from './asiento-contable.controller';
import { AsientoContableService } from './asiento-contable.service';

describe('AsientoContableController', () => {
  let controller: AsientoContableController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AsientoContableController],
      providers: [AsientoContableService],
    }).compile();

    controller = module.get<AsientoContableController>(AsientoContableController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
