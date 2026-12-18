import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ChildDiaryService } from './child-diary.service.js';
import { CreateChildDiaryDto } from '../../../../libs/contracts/src/children-service/child-diary/dto/create-child-diary.dto.js';
import { UpdateChildDiaryDto } from '../../../../libs/contracts/src/children-service/child-diary/dto/update-child-diary.dto.js';
import { CHILDREN_SERVICE_PATTERNS } from '@app/contracts/children-service/children-service.patterns.js';
import { CreateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-sleeping-record.dto.js';
import { UpdateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-sleeping-record.dto.js';
import { CreateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/create-daily-moment.dto.js';
import { CreateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-diapering-record.dto.js';
import { CreateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-eating-record.dto.js';
import { UpdateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/update-daily-moment.dto.js';
import { UpdateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-diapering-record.dto.js';
import { UpdateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-eating-record.dto.js';

@Controller()
export class ChildDiaryController {
  constructor(private readonly childDiaryService: ChildDiaryService) {}

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_CHILD_DIARIES })
  async getChildDiarys(@Payload() childID: string) {
    return this.childDiaryService.getChildDiarys(childID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_CHILD_DIARY })
  async getOneChildDiary(@Payload() childDiaryID: string) {
    return this.childDiaryService.getOneChildDiary(childDiaryID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_CHILD_DIARIES })
  async createChildDiaries(
    @Payload() createChildDiaryDto: CreateChildDiaryDto,
  ) {
    return this.childDiaryService.createChildDiaries(createChildDiaryDto);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_CHILD_DIARIES })
  async updateChildDiarys(
    @Payload()
    {
      childDiaryId,
      updateChildDiaryDto,
    }: {
      childDiaryId: string;
      updateChildDiaryDto: UpdateChildDiaryDto;
    },
  ) {
    return this.childDiaryService.updateChildDiarys(
      childDiaryId,
      updateChildDiaryDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELETE_CHILD_DIARIES })
  async deleteChildDiarys(@Payload() childDiaryID: string) {
    return this.childDiaryService.deleteChildDiarys(childDiaryID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_SLEEPING_RECORDS })
  async getSleepingRecords(@Payload() childDiaryID: string) {
    return this.childDiaryService.getSleepingRecords(childDiaryID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_SLEEPING_RECORD })
  async getOneSleepingRecord(@Payload() sleepingRecordID: string) {
    return this.childDiaryService.getOneSleepingRecord(sleepingRecordID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_SLEEPING_RECORDS })
  async createSleepingRecords(
    @Payload() createSleepingRecordDto: CreateSleepingRecordDto,
  ) {
    return this.childDiaryService.createSleepingRecords(
      createSleepingRecordDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_SLEEPING_RECORDS })
  async updateSleepingRecords(
    @Payload()
    {
      sleepingRecordID,
      updateSleepingRecordDto,
    }: {
      sleepingRecordID: string;
      updateSleepingRecordDto: UpdateSleepingRecordDto;
    },
  ) {
    return this.childDiaryService.updateSleepingRecords(
      sleepingRecordID,
      updateSleepingRecordDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELETE_SLEEPING_RECORDS })
  async deleteSleepingRecords(@Payload() sleepingRecordID: string) {
    return this.childDiaryService.deleteSleepingRecords(sleepingRecordID);
  }

  @MessagePattern({
    cmd: CHILDREN_SERVICE_PATTERNS.GET_DIAPERING_RECORDS_OF_DAY,
  })
  async getDiaperingRecords(@Payload() childDiaryID: string) {
    return this.childDiaryService.getDiaperingRecords(childDiaryID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_DIAPERING_RECORD })
  async getOneDiaperingRecord(@Payload() diaperingRecordID: string) {
    return this.childDiaryService.getOneDiaperingRecord(diaperingRecordID);
  }

  @MessagePattern({
    cmd: CHILDREN_SERVICE_PATTERNS.CREATE_DIAPERING_RECORDS_OF_DAY,
  })
  async createDiaperingRecords(
    @Payload() createDiaperingRecordDto: CreateDiaperingRecordDto,
  ) {
    return this.childDiaryService.createDiaperingRecords(
      createDiaperingRecordDto,
    );
  }

  @MessagePattern({
    cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_DIAPERING_RECORDS_OF_DAY,
  })
  async updateDiaperingRecords(
    @Payload()
    {
      diaperingRecordID,
      updateDiaperingRecordDto,
    }: {
      diaperingRecordID: string;
      updateDiaperingRecordDto: UpdateDiaperingRecordDto;
    },
  ) {
    return this.childDiaryService.updateDiaperingRecords(
      diaperingRecordID,
      updateDiaperingRecordDto,
    );
  }

  @MessagePattern({
    cmd: CHILDREN_SERVICE_PATTERNS.DELETE_DIAPERING_RECORDS_OF_DAY,
  })
  async deleteDiaperingRecords(@Payload() diaperingRecordID: string) {
    return this.childDiaryService.deleteDiaperingRecords(diaperingRecordID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_EATING_RECORDS })
  async getEatingRecords(@Payload() childDiaryID: string) {
    return this.childDiaryService.getEatingRecords(childDiaryID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_EATING_RECORD })
  async getOneEatingRecord(@Payload() eatingRecordID: string) {
    return this.childDiaryService.getOneEatingRecord(eatingRecordID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_EATING_RECORDS })
  async createEatingRecords(
    @Payload() createEatingRecordDto: CreateEatingRecordDto,
  ) {
    return this.childDiaryService.createEatingRecords(createEatingRecordDto);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_EATING_RECORDS })
  async updateEatingRecords(
    @Payload()
    {
      eatingRecordID,
      updateEatingRecordDto,
    }: {
      eatingRecordID: string;
      updateEatingRecordDto: UpdateEatingRecordDto;
    },
  ) {
    return this.childDiaryService.updateEatingRecords(
      eatingRecordID,
      updateEatingRecordDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELETE_EATING_RECORDS })
  async deleteEatingRecords(@Payload() eatingRecordID: string) {
    return this.childDiaryService.deleteEatingRecords(eatingRecordID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_DAILY_MOMENTS })
  async getDailyMoments(@Payload() childDiaryID: string) {
    return this.childDiaryService.getDailyMoments(childDiaryID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_DAILY_MOMENT })
  async getOneDailyMoment(@Payload() dailyMomentID: string) {
    return this.childDiaryService.getOneDailyMoment(dailyMomentID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_DAILY_MOMENTS })
  async createDailyMoments(
    @Payload()
    {
      createDailyMomentDto,
      listImageFile,
    }: {
      createDailyMomentDto: CreateDailyMomentDto;
      listImageFile: Array<Express.Multer.File>;
    },
  ) {
    return this.childDiaryService.createDailyMoments(
      createDailyMomentDto,
      listImageFile,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_DAILY_MOMENTS })
  async updateDailyMoments(
    @Payload()
    {
      dailyMomentID,
      updateDailyMomentDto,
    }: {
      dailyMomentID: string;
      updateDailyMomentDto: UpdateDailyMomentDto;
    },
  ) {
    return this.childDiaryService.updateDailyMoments(
      dailyMomentID,
      updateDailyMomentDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELETE_DAILY_MOMENTS })
  async deleteDailyMoments(@Payload() dailyMomentID: string) {
    return this.childDiaryService.deleteDailyMoments(dailyMomentID);
  }
}
