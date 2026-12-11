import { Test, TestingModule } from '@nestjs/testing';
import { DetalleAsientoController } from './detalle-asiento.controller';
import { DetalleAsientoService } from './detalle-asiento.service';

describe('DetalleAsientoController', () => {
  let controller: DetalleAsientoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DetalleAsientoController],
      providers: [DetalleAsientoService],
    }).compile();

    controller = module.get<DetalleAsientoController>(DetalleAsientoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
