import { Module } from '@nestjs/common';
import { MotherDiaryService } from './mother-diary.service.js';
import { MotherDiaryController } from './mother-diary.controller.js';
import { MotherDiary } from './entities/mother-diary.entity.js';
import { EmotionRecord } from './entities/emotion-record.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([MotherDiary, EmotionRecord])],
  controllers: [MotherDiaryController],
  providers: [MotherDiaryService],
  exports: [TypeOrmModule, MotherDiaryService],
})
export class MotherDiaryModule {}
