import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GrowUpRecordService } from './grow-up-record.service.js';
import { GrowUpRecord } from './entities/grow-up-record.entity.js';

describe('GrowUpRecordService', () => {
  let service: GrowUpRecordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GrowUpRecordService,
        { provide: getRepositoryToken(GrowUpRecord), useValue: {} },
      ],
    }).compile();

    service = module.get<GrowUpRecordService>(GrowUpRecordService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
