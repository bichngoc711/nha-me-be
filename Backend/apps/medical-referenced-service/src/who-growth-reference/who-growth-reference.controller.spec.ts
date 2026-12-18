import { Test, TestingModule } from '@nestjs/testing';
import { WhoGrowthReferenceController } from './who-growth-reference.controller.js';
import { WhoGrowthReferenceService } from './who-growth-reference.service.js';

describe('WhoGrowthReferenceController', () => {
  let controller: WhoGrowthReferenceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WhoGrowthReferenceController],
      providers: [{ provide: WhoGrowthReferenceService, useValue: {} }],
    }).compile();

    controller = module.get<WhoGrowthReferenceController>(
      WhoGrowthReferenceController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
