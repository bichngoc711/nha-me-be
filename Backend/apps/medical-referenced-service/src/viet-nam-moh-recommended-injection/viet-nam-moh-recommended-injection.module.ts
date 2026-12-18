import { Module } from '@nestjs/common';
import { VietNamMohRecommendedInjectionService } from './viet-nam-moh-recommended-injection.service.js';
import { VietNamMohRecommendedInjectionController } from './viet-nam-moh-recommended-injection.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VietNamMOHRecommendedInjection } from './entities/VietNamMOH-recommended-injection.entity.js';
import { VietNamMOHRecommendedVaccine } from './entities/VietNamMOH-recommended-vaccine.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      VietNamMOHRecommendedInjection,
      VietNamMOHRecommendedVaccine,
    ]),
  ],
  controllers: [VietNamMohRecommendedInjectionController],
  providers: [VietNamMohRecommendedInjectionService],
})
export class VietNamMohRecommendedInjectionModule {}
