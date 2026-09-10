import { Test, TestingModule } from '@nestjs/testing';
import { LaptopsController } from './products.controller';
import { LaptopsService } from './products.service';

describe('LaptopsController', () => {
  let controller: LaptopsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LaptopsController],
      providers: [LaptopsService],
    }).compile();

    controller = module.get<LaptopsController>(LaptopsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
