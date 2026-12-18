import { forwardRef, Module } from '@nestjs/common';
import { ChildDiaryService } from './child-diary.service.js';
import { ChildDiaryController } from './child-diary.controller.js';
import { ChildDiary } from './entities/child-diary.entity.js';
import { DailyMoment } from './entities/daily-moment.entity.js';
import { DiaperingRecord } from './entities/diapering-record.entity.js';
import { EatingRecord } from './entities/eating-record.entity.js';
import { SleepingRecord } from './entities/sleeping-record.entity.js';
import { MomentImage } from './entities/moment-image.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChildModule } from '../child/child.module.js';
import { CloudinaryProvider } from '../child/cloundinary/cloudinary.provider.js';
import { CloudinaryService } from '../child/cloundinary/cloudinary.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ChildDiary,
      DailyMoment,
      DiaperingRecord,
      EatingRecord,
      SleepingRecord,
      MomentImage,
    ]),
    forwardRef(() => ChildModule),
  ],
  controllers: [ChildDiaryController],
  providers: [ChildDiaryService, CloudinaryProvider, CloudinaryService],
  exports: [TypeOrmModule, ChildDiaryService],
})
export class ChildDiaryModule {}
