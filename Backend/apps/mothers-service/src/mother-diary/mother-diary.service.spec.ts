import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MotherDiaryService } from './mother-diary.service.js';
import { MotherDiary } from './entities/mother-diary.entity.js';
import { EmotionRecord } from './entities/emotion-record.entity.js';

describe('MotherDiaryService', () => {
  let service: MotherDiaryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MotherDiaryService,
        { provide: getRepositoryToken(MotherDiary), useValue: {} },
        { provide: getRepositoryToken(EmotionRecord), useValue: {} },
      ],
    }).compile();

    service = module.get<MotherDiaryService>(MotherDiaryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
