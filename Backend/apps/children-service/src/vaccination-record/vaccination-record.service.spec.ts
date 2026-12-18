import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VaccinationRecordService } from './vaccination-record.service.js';
import { VaccinationRecord } from './entities/vaccination-record.entity.js';

describe('VaccinationRecordService', () => {
  let service: VaccinationRecordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VaccinationRecordService,
        { provide: getRepositoryToken(VaccinationRecord), useValue: {} },
      ],
    }).compile();

    service = module.get<VaccinationRecordService>(VaccinationRecordService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
