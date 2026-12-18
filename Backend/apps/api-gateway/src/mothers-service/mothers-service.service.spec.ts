import { Test, TestingModule } from '@nestjs/testing';
import { MothersServiceService } from './mothers-service.service.js';

describe('MothersServiceService', () => {
  let service: MothersServiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MothersServiceService],
    }).compile();

    service = module.get<MothersServiceService>(MothersServiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
