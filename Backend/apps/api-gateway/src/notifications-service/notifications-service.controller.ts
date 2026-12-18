import { Controller, Get, Body, Patch, Param, Delete } from '@nestjs/common';
import { NotificationsServiceService } from './notifications-service.service.js';
import { ApiOperation, ApiParam } from '@nestjs/swagger';
import { Can } from '@nestjs/authorization';
import { CanPolicy } from '../auth/policy/can.policy.js';

@Controller('notifications')
export class NotificationsServiceController {
  constructor(
    private readonly notificationsServiceService: NotificationsServiceService,
  ) {}

  @Get('of-user/:userID/:offset/:limit')
  @Can(CanPolicy, 'isUser')
  @ApiParam({ name: 'userID' })
  @ApiParam({ name: 'offset' })
  @ApiParam({ name: 'limit' })
  @ApiOperation({
    description:
      'Lấy thông báo người dùng theo vị trí - offset và số lượng - limit',
  })
  getListNotification(
    @Param('userID') userID: string,
    @Param('offset') offset: number,
    @Param('limit') limit: number,
  ) {
    console.log(
      `Get list notification of user ${userID}, offset ${offset}, limit ${limit}`,
    );
    return this.notificationsServiceService.getListNotification(
      userID,
      offset,
      limit,
    );
  }

  @Get(':notificationID')
  @Can(CanPolicy, 'isUser')
  getOneNotification(@Param('notificationID') notificationID: string) {
    return this.notificationsServiceService.getOneNotification(notificationID);
  }

  @Patch('')
  @Can(CanPolicy, 'isUser')
  markAllAsRead(@Body() listNotificationID: string[]) {
    return this.notificationsServiceService.markAllAsRead(listNotificationID);
  }

  @Patch(':notificationID')
  @Can(CanPolicy, 'isUser')
  markAsRead(@Param('notificationID') notificationID: string) {
    return this.notificationsServiceService.markAsRead(notificationID);
  }

  @Delete(':notificationID')
  @Can(CanPolicy, 'isUser')
  deleteNotifications(@Body() listNotificationID: string[]) {
    return this.notificationsServiceService.deleteListNotification(
      listNotificationID,
    );
  }
}
