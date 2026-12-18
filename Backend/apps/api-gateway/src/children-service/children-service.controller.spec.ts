import { Test, TestingModule } from '@nestjs/testing';
import { ChildrenServiceController } from './children-service.controller.js';
import { ChildrenServiceService } from './children-service.service.js';

describe('ChildrenServiceController', () => {
  let controller: ChildrenServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChildrenServiceController],
      providers: [ChildrenServiceService],
    }).compile();

    controller = module.get<ChildrenServiceController>(
      ChildrenServiceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
