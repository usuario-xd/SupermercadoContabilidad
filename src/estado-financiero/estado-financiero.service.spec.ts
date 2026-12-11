import { Test, TestingModule } from '@nestjs/testing';
import { EstadoFinancieroService } from './estado-financiero.service';

describe('EstadoFinancieroService', () => {
  let service: EstadoFinancieroService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EstadoFinancieroService],
    }).compile();

    service = module.get<EstadoFinancieroService>(EstadoFinancieroService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
