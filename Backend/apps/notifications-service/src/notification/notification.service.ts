import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Notification,
  NotificationType,
} from './entities/notification.entity.js';
import { In, Repository } from 'typeorm';

const enum IdempotencyPrefix {
  HEALTH_EXAMINATION = 'health_examination',
  SCHEDULED_TASK = 'scheduled_task',
  INJECTION = 'injection',
}

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async getListNotification(userID: string, offset: number, limit: number) {
    return await this.notificationRepository.find({
      where: {
        userID: userID,
      },
      skip: offset,
      take: limit,
      order: {
        datetime: 'DESC',
      },
    });
  }

  async getOneNotification(notificationID: string) {
    return await this.notificationRepository.findOneBy({ ID: notificationID });
  }

  async markAllAsRead(listNotificationID: string[]) {
    return await this.notificationRepository.update(
      { ID: In(listNotificationID) },
      { isRead: true },
    );
  }

  async markAsRead(notificationID: string) {
    return await this.notificationRepository.update(
      { ID: notificationID },
      { isRead: true },
    );
  }

  async markAsSent(notificationID: string) {
    return await this.notificationRepository.update(
      { ID: notificationID },
      { isSent: true },
    );
  }

  async markAllAsSent(listNotificationID: string[]) {
    return await this.notificationRepository.update(
      { ID: In(listNotificationID) },
      { isSent: true },
    );
  }

  async deleteListNotification(listNotificationID: string[]) {
    return await this.notificationRepository.delete({
      ID: In(listNotificationID),
    });
  }

  // Gửi tới tất cả thành viên trong gia đình (nếu có)
  async handleInjectionNotifyEvent(object: any) {
    // Kiểm tra idempotency key
    const idempotencyID = IdempotencyPrefix.INJECTION + object.ID;
    const check = await this.notificationRepository.exists({
      where: { idempotencyID: idempotencyID },
    });

    // Nếu đã có thì bỏ qua, nếu chưa có thì thêm thực thể vào database
    if (!check) {
      const notification = new Notification();
      notification.content = object.notificationContent;
      notification.idempotencyID = idempotencyID;
      notification.isRead = false;
      notification.type = NotificationType.INJECTION;
      notification.userID = object.userID;

      await this.notificationRepository.save(notification);
    }
  }

  async handleHealthExaminationNotifyEvent(object: any) {
    // Kiểm tra idempotency key
    const idempotencyID = IdempotencyPrefix.HEALTH_EXAMINATION + object.ID;
    const check = await this.notificationRepository.exists({
      where: { idempotencyID: idempotencyID },
    });

    // Nếu đã có thì bỏ qua, nếu chưa có thì thêm thực thể vào database
    if (!check) {
      const notification = new Notification();
      notification.content = object.notificationContent;
      notification.idempotencyID = idempotencyID;
      notification.isRead = false;
      notification.type = NotificationType.HEALTH_EXAMINATION;
      notification.userID = object.userID;

      await this.notificationRepository.save(notification);
    }
  }

  async handleScheduledTaskNotifyEvent(object: any) {
    // Kiểm tra idempotency key
    const idempotencyID = IdempotencyPrefix.SCHEDULED_TASK + object.ID;
    const check = await this.notificationRepository.exists({
      where: { idempotencyID: idempotencyID },
    });

    // Nếu đã có thì bỏ qua, nếu chưa có thì thêm thực thể vào database
    if (!check) {
      const notification = new Notification();
      notification.content = object.notificationContent;
      notification.idempotencyID = idempotencyID;
      notification.isRead = false;
      notification.type = NotificationType.SCHEDULED_TASK;
      notification.userID = object.userID;

      await this.notificationRepository.save(notification);
    }
  }
}
