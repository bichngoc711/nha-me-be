import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ChildDiaryService } from './child-diary.service.js';
import { ChildDiary } from './entities/child-diary.entity.js';
import { DailyMoment } from './entities/daily-moment.entity.js';
import { DiaperingRecord } from './entities/diapering-record.entity.js';
import { EatingRecord } from './entities/eating-record.entity.js';
import { SleepingRecord } from './entities/sleeping-record.entity.js';

describe('ChildDiaryService', () => {
  let service: ChildDiaryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChildDiaryService,
        { provide: getRepositoryToken(ChildDiary), useValue: {} },
        { provide: getRepositoryToken(DailyMoment), useValue: {} },
        { provide: getRepositoryToken(DiaperingRecord), useValue: {} },
        { provide: getRepositoryToken(EatingRecord), useValue: {} },
        { provide: getRepositoryToken(SleepingRecord), useValue: {} },
      ],
    }).compile();

    service = module.get<ChildDiaryService>(ChildDiaryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
