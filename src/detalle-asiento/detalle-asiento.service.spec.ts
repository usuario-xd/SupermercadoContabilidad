import { Test, TestingModule } from '@nestjs/testing';
import { DetalleAsientoService } from './detalle-asiento.service';

describe('DetalleAsientoService', () => {
  let service: DetalleAsientoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DetalleAsientoService],
    }).compile();

    service = module.get<DetalleAsientoService>(DetalleAsientoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
