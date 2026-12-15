import { Test, TestingModule } from '@nestjs/testing';
import { LibroDiarioController } from './libro-diario.controller';
import { LibroDiarioService } from './libro-diario.service';

describe('LibroDiarioController', () => {
  let controller: LibroDiarioController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LibroDiarioController],
      providers: [LibroDiarioService],
    }).compile();

    controller = module.get<LibroDiarioController>(LibroDiarioController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
