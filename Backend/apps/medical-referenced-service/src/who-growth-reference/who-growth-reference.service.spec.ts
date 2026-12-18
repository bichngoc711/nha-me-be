import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WhoGrowthReferenceService } from './who-growth-reference.service.js';
import { WHOGrowthReference } from './entities/WHO-growth-reference.entity.js';

describe('WhoGrowthReferenceService', () => {
  let service: WhoGrowthReferenceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WhoGrowthReferenceService,
        { provide: getRepositoryToken(WHOGrowthReference), useValue: {} },
      ],
    }).compile();

    service = module.get<WhoGrowthReferenceService>(WhoGrowthReferenceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
