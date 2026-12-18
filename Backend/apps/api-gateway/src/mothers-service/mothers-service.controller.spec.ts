import { Test, TestingModule } from '@nestjs/testing';
import { MothersServiceController } from './mothers-service.controller.js';
import { MothersServiceService } from './mothers-service.service.js';

describe('MothersServiceController', () => {
  let controller: MothersServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MothersServiceController],
      providers: [MothersServiceService],
    }).compile();

    controller = module.get<MothersServiceController>(MothersServiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
