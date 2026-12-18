import { Test, TestingModule } from '@nestjs/testing';
import { GrowUpRecordController } from './grow-up-record.controller.js';
import { GrowUpRecordService } from './grow-up-record.service.js';

describe('GrowUpRecordController', () => {
  let controller: GrowUpRecordController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GrowUpRecordController],
      providers: [{ provide: GrowUpRecordService, useValue: {} }],
    }).compile();

    controller = module.get<GrowUpRecordController>(GrowUpRecordController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
