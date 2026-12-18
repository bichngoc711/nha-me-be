import { Test, TestingModule } from '@nestjs/testing';
import { MedicalReferencedServiceController } from './medical-referenced-service.controller.js';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';

describe('MedicalReferencedServiceController', () => {
  let controller: MedicalReferencedServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MedicalReferencedServiceController],
      providers: [MedicalReferencedServiceService],
    }).compile();

    controller = module.get<MedicalReferencedServiceController>(
      MedicalReferencedServiceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
