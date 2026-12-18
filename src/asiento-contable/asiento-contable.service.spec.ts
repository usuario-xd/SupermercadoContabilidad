import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AsientoContableService } from './asiento-contable.service';
import { AsientoContable } from './entities/asiento-contable.entity';

describe('AsientoContableService', () => {
  let service: AsientoContableService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsientoContableService,
        { provide: getRepositoryToken(AsientoContable), useValue: {} },
      ],
    }).compile();

    service = module.get<AsientoContableService>(AsientoContableService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
