import { Test, TestingModule } from '@nestjs/testing';
import { VietNamMohRecommendedInjectionController } from './viet-nam-moh-recommended-injection.controller.js';
import { VietNamMohRecommendedInjectionService } from './viet-nam-moh-recommended-injection.service.js';

describe('VietNamMohRecommendedInjectionController', () => {
  let controller: VietNamMohRecommendedInjectionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VietNamMohRecommendedInjectionController],
      providers: [
        { provide: VietNamMohRecommendedInjectionService, useValue: {} },
      ],
    }).compile();

    controller = module.get<VietNamMohRecommendedInjectionController>(
      VietNamMohRecommendedInjectionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
