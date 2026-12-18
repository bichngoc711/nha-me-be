import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HealthExaminationService } from './health-examination.service.js';
import { HealthExamination } from './entities/health-examination.entity.js';

describe('HealthExaminationService', () => {
  let service: HealthExaminationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthExaminationService,
        { provide: getRepositoryToken(HealthExamination), useValue: {} },
      ],
    }).compile();

    service = module.get<HealthExaminationService>(HealthExaminationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
