import { Controller, Get } from '@nestjs/common';
import { ChildrenServiceService } from './children-service.service.js';

@Controller()
export class ChildrenServiceController {
  constructor(private readonly childrenService: ChildrenServiceService) {}

  @Get('health')
  checkHealth() {
    return this.childrenService.checkHealth();
  }
}
