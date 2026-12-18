import { Module } from '@nestjs/common';
import { WhoGrowthReferenceService } from './who-growth-reference.service.js';
import { WhoGrowthReferenceController } from './who-growth-reference.controller.js';
import { WHOGrowthReference } from './entities/WHO-growth-reference.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([WHOGrowthReference])],
  controllers: [WhoGrowthReferenceController],
  providers: [WhoGrowthReferenceService],
})
export class WhoGrowthReferenceModule {}
