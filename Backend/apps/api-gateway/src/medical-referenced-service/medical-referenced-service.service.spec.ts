import { Test, TestingModule } from '@nestjs/testing';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';

describe('MedicalReferencedServiceService', () => {
  let service: MedicalReferencedServiceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MedicalReferencedServiceService],
    }).compile();

    service = module.get<MedicalReferencedServiceService>(
      MedicalReferencedServiceService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
