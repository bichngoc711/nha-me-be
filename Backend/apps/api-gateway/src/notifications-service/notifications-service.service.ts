import { Inject, Injectable } from '@nestjs/common';
import {
  ClientProxy,
  ClientProxyFactory,
} from '@nestjs/microservices';
import { NOTIFICATIONS_SERVICE } from './constants.js';
import { NOTIFICATIONS_SERVICE_PATTERNS } from '@app/contracts/notifications-service/service.patterns.js';

@Injectable()
export class NotificationsServiceService {
  constructor(
    @Inject(NOTIFICATIONS_SERVICE)
    private notificationClient: ClientProxy,
  ) {
    this.notificationClient = ClientProxyFactory.create({
      options: {
        host: process.env.NOTIFICATION_SERVICE_HOST,
        port: Number.parseInt(process.env.NOTIFICATION_SERVICE_PORT!),
      },
    });
  }

  getListNotification(userID: string, offset: number, limit: number) {
    console.log(
      `Get list notification of user ${userID}, offset ${offset}, limit ${limit}`,
    );
    console.log(this.notificationClient.status);
    return this.notificationClient.send(
      { cmd: NOTIFICATIONS_SERVICE_PATTERNS.GET_LIST_NOTIFICATION_OF_ONE_USER },
      { userID, offset, limit },
    );
  }

  getOneNotification(notificationID: string) {
    return this.notificationClient.send(
      { cmd: NOTIFICATIONS_SERVICE_PATTERNS.GET_ONE_NOTIFICATION },
      notificationID,
    );
  }

  markAllAsRead(listNotificationID: string[]) {
    return this.notificationClient.send(
      { cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_ALL_AS_READ },
      listNotificationID,
    );
  }

  markAsRead(notificationID: string) {
    return this.notificationClient.send(
      { cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_AS_READ_NOTIFICATION },
      notificationID,
    );
  }

  deleteListNotification(listNotificationID: string[]) {
    return this.notificationClient.send(
      { cmd: NOTIFICATIONS_SERVICE_PATTERNS.DELETE_LIST_NOTIFICATION },
      listNotificationID,
    );
  }
}
