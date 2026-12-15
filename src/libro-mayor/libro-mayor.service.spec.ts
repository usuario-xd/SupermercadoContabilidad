import { Test, TestingModule } from '@nestjs/testing';
import { LibroMayorService } from './libro-mayor.service';

describe('LibroMayorService', () => {
  let service: LibroMayorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LibroMayorService],
    }).compile();

    service = module.get<LibroMayorService>(LibroMayorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
