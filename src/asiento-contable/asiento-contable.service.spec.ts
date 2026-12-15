import { Test, TestingModule } from '@nestjs/testing';
import { AsientoContableService } from './asiento-contable.service';

describe('AsientoContableService', () => {
  let service: AsientoContableService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AsientoContableService],
    }).compile();

    service = module.get<AsientoContableService>(AsientoContableService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
