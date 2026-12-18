import { Test, TestingModule } from '@nestjs/testing';
import { MotherDiaryController } from './mother-diary.controller.js';
import { MotherDiaryService } from './mother-diary.service.js';

describe('MotherDiaryController', () => {
  let controller: MotherDiaryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MotherDiaryController],
      providers: [{ provide: MotherDiaryService, useValue: {} }],
    }).compile();

    controller = module.get<MotherDiaryController>(MotherDiaryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
