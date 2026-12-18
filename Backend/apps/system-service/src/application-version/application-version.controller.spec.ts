import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationVersionController } from './application-version.controller.js';
import { ApplicationVersionService } from './application-version.service.js';

describe('ApplicationVersionController', () => {
  let controller: ApplicationVersionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApplicationVersionController],
      providers: [{ provide: ApplicationVersionService, useValue: {} }],
    }).compile();

    controller = module.get<ApplicationVersionController>(
      ApplicationVersionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
