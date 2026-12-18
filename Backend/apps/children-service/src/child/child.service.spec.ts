import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ChildService } from './child.service.js';
import { Child } from './entities/child.entity.js';

describe('ChildService', () => {
  let service: ChildService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChildService,
        { provide: getRepositoryToken(Child), useValue: {} },
      ],
    }).compile();

    service = module.get<ChildService>(ChildService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
