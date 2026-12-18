import { Controller, Get } from '@nestjs/common';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';

@Controller()
export class MedicalReferencedServiceController {
  constructor(
    private readonly medicalReferencedServiceService: MedicalReferencedServiceService,
  ) {}

  @Get('health')
  checkHealth() {
    return this.medicalReferencedServiceService.checkHealth();
  }
}
