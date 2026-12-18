import { Test, TestingModule } from '@nestjs/testing';
import { EstadoFinancieroController } from './estado-financiero.controller';
import { EstadoFinancieroService } from './estado-financiero.service';

describe('EstadoFinancieroController', () => {
  let controller: EstadoFinancieroController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EstadoFinancieroController],
      providers: [EstadoFinancieroService],
    }).compile();

    controller = module.get<EstadoFinancieroController>(EstadoFinancieroController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
