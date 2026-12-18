import { Test, TestingModule } from '@nestjs/testing';
import { HealthExaminationController } from './health-examination.controller.js';
import { HealthExaminationService } from './health-examination.service.js';

describe('HealthExaminationController', () => {
  let controller: HealthExaminationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthExaminationController],
      providers: [{ provide: HealthExaminationService, useValue: {} }],
    }).compile();

    controller = module.get<HealthExaminationController>(
      HealthExaminationController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
