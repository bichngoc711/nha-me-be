import { Injectable, Inject } from '@nestjs/common';
import { MOTHERS_SERVICE } from './constants.js';
import {
  ClientProxy,
  ClientProxyFactory,
} from '@nestjs/microservices';
import { MOTHERS_SERVICE_PATTERNS } from '@app/contracts/mothers-service/service.patterns.js';
import { CreateMotherDiaryDto } from '@app/contracts/mothers-service/mother-diary/dto/create-mother-diary.dto.js';
import { UpdateMotherDiaryDto } from '@app/contracts/mothers-service/mother-diary/dto/update-mother-diary.dto.js';
import { CreateHealthExaminationDto } from '@app/contracts/mothers-service/health-examination/dto/create-health-examination.dto.js';
import { UpdateHealthExaminationDto } from '@app/contracts/mothers-service/health-examination/dto/update-health-examination.dto.js';
import { CreateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/create-emotion-record.dto.js';
import { UpdateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/update-emotion-record.dto.js';
import { firstValueFrom } from 'rxjs';
@Injectable()
export class MothersServiceService {
  constructor(
    @Inject(MOTHERS_SERVICE)
    private mothersClient: ClientProxy,
  ) {
    this.mothersClient = ClientProxyFactory.create({
      options: {
        host: process.env.MOTHER_SERVICE_HOST,
        port: Number.parseInt(process.env.MOTHER_SERVICE_PORT!),
      },
    });
  }

  async getDiary(userID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.GET_DIARY },
        userID,
      ),
    );
  }

  async getOneDiaryDay(diaryID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.GET_ONE_DAIRY_DAY },
        diaryID,
      ),
    );
  }

  async createDiaryDays(createMotherDiaryDto: CreateMotherDiaryDto) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.CREATE_DIARY_DAYS },
        createMotherDiaryDto,
      ),
    );
  }

  async updateDiaryDays(
    diaryID: string,
    updateMotherDiaryDto: UpdateMotherDiaryDto,
  ) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.MODIFY_DIARY_DAYS },
        { diaryID, updateMotherDiaryDto },
      ),
    );
  }

  async deleteDiaryDays(diaryID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.DELETE_DIARY_DAYS },
        diaryID,
      ),
    );
  }

  async getOneEmotionRecord(emotionRecordID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.GET_ONE_EMOTION_RECORD },
        emotionRecordID,
      ),
    );
  }

  async createEmotionRecords(createEmotionRecordDto: CreateEmotionRecordDto) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.CREATE_EMOTION_RECORDS },
        createEmotionRecordDto,
      ),
    );
  }

  async updateEmotionRecords(
    emotionRecordID: string,
    updateEmotionRecordDto: UpdateEmotionRecordDto,
  ) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.MODIFY_EMOTION_RECORDS },
        { emotionRecordID, updateEmotionRecordDto },
      ),
    );
  }

  async deleteEmotionRecords(emotionRecordID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.DELETE_EMOTION_RECORDS },
        emotionRecordID,
      ),
    );
  }

  async getHealthExaminations(userID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.GET_HEALTH_EXAMINATIONS },
        userID,
      ),
    );
  }

  async getOneHealthExamination(healthExaminationID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.GET_ONE_HEALTH_EXAMINATION },
        healthExaminationID,
      ),
    );
  }

  async createHealthExaminations(
    createHealthExaminationDto: CreateHealthExaminationDto,
  ) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.CREATE_HEALTH_EXAMINATIONS },
        createHealthExaminationDto,
      ),
    );
  }

  async updateHealthExaminations(
    healthExaminationID: string,
    updateHealthExaminationDto: UpdateHealthExaminationDto,
  ) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.MODIFY_HEALTH_EXAMINATIONS },
        { healthExaminationID, updateHealthExaminationDto },
      ),
    );
  }

  async deleteHealthExaminations(healthExaminationID: string) {
    return await firstValueFrom(
      this.mothersClient.send(
        { cmd: MOTHERS_SERVICE_PATTERNS.DELTE_HEALTH_EXAMINATIONS },
        healthExaminationID,
      ),
    );
  }
}
