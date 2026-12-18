import { Module } from '@nestjs/common';
import { NotificationsServiceService } from './notifications-service.service.js';
import { NotificationsServiceController } from './notifications-service.controller.js';
import { NOTIFICATIONS_SERVICE } from './constants.js';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: NOTIFICATIONS_SERVICE,
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [NotificationsServiceController],
  providers: [NotificationsServiceService],
})
export class NotificationsServiceModule {}
