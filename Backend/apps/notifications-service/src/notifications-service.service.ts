import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationsServiceService {
  checkHealth() {
    return 'Notification service OK';
  }
}
