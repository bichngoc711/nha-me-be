import { Test, TestingModule } from '@nestjs/testing';
import { MedicalReferencedServiceController } from './medical-referenced-service.controller.js';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';

describe('MedicalReferencedServiceController', () => {
  let medicalReferencedServiceController: MedicalReferencedServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [MedicalReferencedServiceController],
      providers: [MedicalReferencedServiceService],
    }).compile();

    medicalReferencedServiceController =
      app.get<MedicalReferencedServiceController>(
        MedicalReferencedServiceController,
      );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(medicalReferencedServiceController.getHello()).toBe(
        'Hello World!',
      );
    });
  });
});
