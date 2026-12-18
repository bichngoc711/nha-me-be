import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MotherDiaryService } from './mother-diary.service.js';
import { CreateMotherDiaryDto } from '../../../../libs/contracts/src/mothers-service/mother-diary/dto/create-mother-diary.dto.js';
import { UpdateMotherDiaryDto } from '../../../../libs/contracts/src/mothers-service/mother-diary/dto/update-mother-diary.dto.js';
import { MOTHERS_SERVICE_PATTERNS } from '@app/contracts/mothers-service/mother-service.patterns.js';
import { CreateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/create-emotion-record.dto.js';
import { UpdateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/update-emotion-record.dto.js';
@Controller()
export class MotherDiaryController {
  constructor(private readonly motherDiaryService: MotherDiaryService) {}

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.GET_DIARY })
  async getDiary(@Payload() userID: string) {
    return this.motherDiaryService.getDiary(userID);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.GET_ONE_DAIRY_DAY })
  async getOneDiaryDay(@Payload() diaryID: string) {
    return this.motherDiaryService.getOneDiaryDay(diaryID);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.CREATE_DIARY_DAYS })
  async createDiaryDays(@Payload() createMotherDiaryDto: CreateMotherDiaryDto) {
    return this.motherDiaryService.createDiaryDays(createMotherDiaryDto);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.MODIFY_DIARY_DAYS })
  async updateDiaryDays(
    @Payload()
    {
      diaryID,
      updateMotherDiaryDto,
    }: {
      diaryID: string;
      updateMotherDiaryDto: UpdateMotherDiaryDto;
    },
  ) {
    return this.motherDiaryService.updateDiaryDays(
      diaryID,
      updateMotherDiaryDto,
    );
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.DELETE_DIARY_DAYS })
  async deleteDiaryDays(@Payload() diaryID: string) {
    return this.motherDiaryService.deleteDiaryDays(diaryID);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.GET_ONE_EMOTION_RECORD })
  async getOneEmotionRecord(@Payload() emotionRecordID: string) {
    return this.motherDiaryService.getOneEmotionRecord(emotionRecordID);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.CREATE_EMOTION_RECORDS })
  async createEmotionRecords(
    @Payload() createEmotionRecordDto: CreateEmotionRecordDto,
  ) {
    return this.motherDiaryService.createEmotionRecords(createEmotionRecordDto);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.MODIFY_EMOTION_RECORDS })
  async updateEmotionRecords(
    @Payload()
    {
      emotionRecordID,
      updateEmotionRecordDto,
    }: {
      emotionRecordID: string;
      updateEmotionRecordDto: UpdateEmotionRecordDto;
    },
  ) {
    return this.motherDiaryService.updateEmotionRecords(
      emotionRecordID,
      updateEmotionRecordDto,
    );
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.DELETE_EMOTION_RECORDS })
  async deleteEmotionRecords(@Payload() emotionRecordID: string) {
    return this.motherDiaryService.deleteEmotionRecords(emotionRecordID);
  }
}
