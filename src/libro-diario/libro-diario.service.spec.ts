import { Test, TestingModule } from '@nestjs/testing';
import { LibroDiarioService } from './libro-diario.service';

describe('LibroDiarioService', () => {
  let service: LibroDiarioService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LibroDiarioService],
    }).compile();

    service = module.get<LibroDiarioService>(LibroDiarioService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
