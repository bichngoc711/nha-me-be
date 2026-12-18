import { Test, TestingModule } from '@nestjs/testing';
import { MothersServiceController } from './mothers-service.controller.js';
import { MothersServiceService } from './mothers-service.service.js';

describe('MothersServiceController', () => {
  let mothersServiceController: MothersServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [MothersServiceController],
      providers: [MothersServiceService],
    }).compile();

    mothersServiceController = app.get<MothersServiceController>(
      MothersServiceController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(mothersServiceController.getHello()).toBe('Hello World!');
    });
  });
});
