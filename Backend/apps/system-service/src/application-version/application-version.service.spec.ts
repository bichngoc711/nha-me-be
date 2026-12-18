import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApplicationVersionService } from './application-version.service.js';
import { ApplicationVersion } from './entities/application-version.entity.js';

describe('ApplicationVersionService', () => {
  let service: ApplicationVersionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationVersionService,
        { provide: getRepositoryToken(ApplicationVersion), useValue: {} },
      ],
    }).compile();

    service = module.get<ApplicationVersionService>(ApplicationVersionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
