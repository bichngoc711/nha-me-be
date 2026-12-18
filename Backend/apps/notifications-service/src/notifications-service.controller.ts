import { Controller, Get } from '@nestjs/common';
import { NotificationsServiceService } from './notifications-service.service.js';

@Controller()
export class NotificationsServiceController {
  constructor(
    private readonly notificationsServiceService: NotificationsServiceService,
  ) {}

  @Get('health')
  checkHealth() {
    return this.notificationsServiceService.checkHealth();
  }
}
