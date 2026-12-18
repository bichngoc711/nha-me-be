import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, Transport } from '@nestjs/microservices';
import { NotificationService } from './notification.service.js';
import { NOTIFICATIONS_SERVICE_PATTERNS } from '@app/contracts/notifications-service/notification-service.patterns.js';

@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @MessagePattern({
    cmd: NOTIFICATIONS_SERVICE_PATTERNS.GET_LIST_NOTIFICATION_OF_ONE_USER,
  })
  async getListNotification(
    @Payload()
    {
      userID,
      offset,
      limit,
    }: {
      userID: string;
      offset: number;
      limit: number;
    },
  ) {
    return this.notificationService.getListNotification(userID, offset, limit);
  }

  @MessagePattern({ cmd: NOTIFICATIONS_SERVICE_PATTERNS.GET_ONE_NOTIFICATION })
  async getOneNotification(@Payload() notificationID: string) {
    return this.notificationService.getOneNotification(notificationID);
  }

  @MessagePattern({ cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_ALL_AS_READ })
  async markAllAsRead(@Payload() listNotificationID: string[]) {
    return this.notificationService.markAllAsRead(listNotificationID);
  }

  @MessagePattern({
    cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_AS_READ_NOTIFICATION,
  })
  async markAsRead(@Payload() notificationID: string) {
    return this.notificationService.markAsRead(notificationID);
  }

  @MessagePattern({ cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_ALL_AS_SENT })
  async markAllAsSent(@Payload() listNotificationID: string[]) {
    return this.notificationService.markAllAsSent(listNotificationID);
  }

  @MessagePattern({
    cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_AS_SENT_NOTIFICATION,
  })
  async markAsSent(@Payload() notificationID: string) {
    return this.notificationService.markAsSent(notificationID);
  }

  @MessagePattern({
    cmd: NOTIFICATIONS_SERVICE_PATTERNS.MARK_AS_READ_NOTIFICATION,
  })
  async deleteListNotification(@Payload() listNotificationID: string[]) {
    return this.notificationService.deleteListNotification(listNotificationID);
  }

  @MessagePattern(
    { cmd: NOTIFICATIONS_SERVICE_PATTERNS.LISTEN_ON_CHILDREN_SERVICE },
    Transport.RMQ,
  )
  async listenOnChildrenServiceForInjectionReminding(@Payload() object: any) {
    return this.notificationService.handleInjectionNotifyEvent(object);
  }

  @MessagePattern({
    cmd: NOTIFICATIONS_SERVICE_PATTERNS.LISTEN_ON_MOTHERS_SERVICE,
  })
  async listenOnMothersServiceForHealthExaminationReminding(
    @Payload() object: any,
  ) {
    return this.notificationService.handleHealthExaminationNotifyEvent(object);
  }

  @MessagePattern(
    { cmd: NOTIFICATIONS_SERVICE_PATTERNS.LISTEN_ON_USERS_SERVICE },
    Transport.RMQ,
  )
  async listenOnUsersServiceForScheduledTaskReminding(@Payload() object: any) {
    return this.notificationService.handleScheduledTaskNotifyEvent(object);
  }
}
