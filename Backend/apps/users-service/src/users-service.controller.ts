import { Controller, Get } from '@nestjs/common';
import { UsersServiceService } from './users-service.service.js';

@Controller()
export class UsersServiceController {
  constructor(private readonly userServiceService: UsersServiceService) {}

  @Get('health')
  checkHealth() {
    return this.userServiceService.checkHealth();
  }
}
