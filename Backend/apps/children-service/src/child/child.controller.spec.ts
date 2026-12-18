import { Test, TestingModule } from '@nestjs/testing';
import { ChildController } from './child.controller.js';
import { ChildService } from './child.service.js';

describe('ChildController', () => {
  let controller: ChildController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChildController],
      providers: [{ provide: ChildService, useValue: {} }],
    }).compile();

    controller = module.get<ChildController>(ChildController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
