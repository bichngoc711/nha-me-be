import { Controller, Get } from '@nestjs/common';
import { MothersServiceService } from './mothers-service.service.js';

@Controller()
export class MothersServiceController {
  constructor(private readonly mothersServiceService: MothersServiceService) {}

  @Get('health')
  checkHealth() {
    return this.mothersServiceService.checkHealth();
  }
}
