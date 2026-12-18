import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsServiceController } from './notifications-service.controller.js';
import { NotificationsServiceService } from './notifications-service.service.js';

describe('NotificationsServiceController', () => {
  let controller: NotificationsServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsServiceController],
      providers: [NotificationsServiceService],
    }).compile();

    controller = module.get<NotificationsServiceController>(
      NotificationsServiceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
