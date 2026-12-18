import { Test, TestingModule } from '@nestjs/testing';
import { UsersServiceController } from './users-service.controller.js';
import { UsersServiceService } from './users-service.service.js';

describe('UsersServiceController', () => {
  let controller: UsersServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersServiceController],
      providers: [UsersServiceService],
    }).compile();

    controller = module.get<UsersServiceController>(UsersServiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
