import { Test, TestingModule } from '@nestjs/testing';
import { ChildrenServiceService } from './children-service.service.js';

describe('ChildrenServiceService', () => {
  let service: ChildrenServiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChildrenServiceService],
    }).compile();

    service = module.get<ChildrenServiceService>(ChildrenServiceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
