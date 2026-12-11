import { Test, TestingModule } from '@nestjs/testing';
import { LibroMayorController } from './libro-mayor.controller';
import { LibroMayorService } from './libro-mayor.service';

describe('LibroMayorController', () => {
  let controller: LibroMayorController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LibroMayorController],
      providers: [LibroMayorService],
    }).compile();

    controller = module.get<LibroMayorController>(LibroMayorController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
