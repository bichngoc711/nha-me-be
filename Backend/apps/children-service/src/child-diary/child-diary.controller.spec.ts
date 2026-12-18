import { Test, TestingModule } from '@nestjs/testing';
import { ChildDiaryController } from './child-diary.controller.js';
import { ChildDiaryService } from './child-diary.service.js';

describe('ChildDiaryController', () => {
  let controller: ChildDiaryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChildDiaryController],
      providers: [{ provide: ChildDiaryService, useValue: {} }],
    }).compile();

    controller = module.get<ChildDiaryController>(ChildDiaryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
