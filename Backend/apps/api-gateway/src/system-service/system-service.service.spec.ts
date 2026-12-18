import { Test, TestingModule } from '@nestjs/testing';
import { SystemServiceService } from './system-service.service.js';

describe('SystemServiceService', () => {
  let service: SystemServiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SystemServiceService],
    }).compile();

    service = module.get<SystemServiceService>(SystemServiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
