import { Test, TestingModule } from '@nestjs/testing';
import { SystemServiceController } from './system-service.controller.js';
import { SystemServiceService } from './system-service.service.js';

describe('SystemServiceController', () => {
  let systemServiceController: SystemServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [SystemServiceController],
      providers: [SystemServiceService],
    }).compile();

    systemServiceController = app.get<SystemServiceController>(
      SystemServiceController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(systemServiceController.getHello()).toBe('Hello World!');
    });
  });
});
