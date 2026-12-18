import { Test, TestingModule } from '@nestjs/testing';
import { ChildrenServiceController } from './children-service.controller.js';
import { ChildrenServiceService } from './children-service.service.js';

describe('ChildrenServiceController', () => {
  let childrenServiceController: ChildrenServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [ChildrenServiceController],
      providers: [ChildrenServiceService],
    }).compile();

    childrenServiceController = app.get<ChildrenServiceController>(
      ChildrenServiceController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(childrenServiceController.getHello()).toBe('Hello World!');
    });
  });
});
