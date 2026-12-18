import { Test, TestingModule } from '@nestjs/testing';
import { SystemServiceController } from './system-service.controller.js';
import { SystemServiceService } from './system-service.service.js';

describe('SystemServiceController', () => {
  let controller: SystemServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SystemServiceController],
      providers: [SystemServiceService],
    }).compile();

    controller = module.get<SystemServiceController>(SystemServiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
