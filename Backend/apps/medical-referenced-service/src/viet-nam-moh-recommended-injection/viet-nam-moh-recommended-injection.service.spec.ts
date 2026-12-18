import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VietNamMohRecommendedInjectionService } from './viet-nam-moh-recommended-injection.service.js';
import { VietNamMOHRecommendedInjection } from './entities/VietNamMOH-recommended-injection.entity.js';

describe('VietNamMohRecommendedInjectionService', () => {
  let service: VietNamMohRecommendedInjectionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VietNamMohRecommendedInjectionService,
        {
          provide: getRepositoryToken(VietNamMOHRecommendedInjection),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<VietNamMohRecommendedInjectionService>(
      VietNamMohRecommendedInjectionService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
