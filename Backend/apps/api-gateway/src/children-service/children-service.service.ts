import { Injectable, Inject } from '@nestjs/common';
import { CHILDREN_SERVICE } from './constants.js';
import {
  ClientProxy,
  ClientProxyFactory,
} from '@nestjs/microservices';
import { CHILDREN_SERVICE_PATTERNS } from '@app/contracts/children-service/service.patterns.js';
import { firstValueFrom } from 'rxjs';
import { CreateChildDto } from '@app/contracts/children-service/child/dto/create-child.dto.js';
import { UpdateChildDto } from '@app/contracts/children-service/child/dto/update-child.dto.js';
import { CreateGrowUpRecordDto } from '@app/contracts/children-service/grow-up-record/dto/create-grow-up-record.dto.js';
import { UpdateGrowUpRecordDto } from '@app/contracts/children-service/grow-up-record/dto/update-grow-up-record.dto.js';
import { CreateVaccinationRecordDto } from '@app/contracts/children-service/vaccination-record/dto/create-vaccination-record.dto.js';
import { UpdateVaccinationRecordDto } from '@app/contracts/children-service/vaccination-record/dto/update-vaccination-record.dto.js';
import { CreateChildDiaryDto } from '@app/contracts/children-service/child-diary/dto/create-child-diary.dto.js';
import { UpdateChildDiaryDto } from '@app/contracts/children-service/child-diary/dto/update-child-diary.dto.js';
import { CreateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/create-daily-moment.dto.js';
import { CreateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-diapering-record.dto.js';
import { CreateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-eating-record.dto.js';
import { CreateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-sleeping-record.dto.js';
import { UpdateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-diapering-record.dto.js';
import { UpdateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-eating-record.dto.js';
import { UpdateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-sleeping-record.dto.js';
import { UpdateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/update-daily-moment.dto.js';

@Injectable()
export class ChildrenServiceService {
  constructor(
    @Inject(CHILDREN_SERVICE)
    private childrenClient: ClientProxy,
  ) {
    this.childrenClient = ClientProxyFactory.create({
      options: {
        host: process.env.CHILDREN_SERVICE_HOST,
        port: Number.parseInt(process.env.CHILDREN_SERVICE_PORT!),
      },
    });
  }

  async getChildProfiles(userID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_CHILD_PROFILES },
        userID,
      ),
    );
  }

  async getOneChildProfile(childID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_CHILD_INFOR },
        childID,
      ),
    );
  }

  async createChildProfiles(createChildDto: CreateChildDto) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_CHILD_PROFILES },
        createChildDto,
      ),
    );
  }

  async updateChildProfiles(childID: string, updateChildDto: UpdateChildDto) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_CHILD_PROFILES },
        { childID, updateChildDto },
      ),
    );
  }

  async updateProfileImage(childID: string, imageFile: Express.Multer.File) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.UPLOAD_CHILD_PROFILE_PICTURE },
        { childID, imageFile },
      ),
    );
  }

  async deleteChildProfiles(childID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_CHILD_PROFILES },
        childID,
      ),
    );
  }

  async getGrowUpRecords(childID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_GROW_UP_RECORDS },
        childID,
      ),
    );
  }

  async getOneGrowUpRecord(growUpRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_GROW_UP_RECORDS },
        growUpRecordID,
      ),
    );
  }

  async createGrowUpRecords(createGrowUpRecordDto: CreateGrowUpRecordDto) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_GROW_UP_RECORDS },
        createGrowUpRecordDto,
      ),
    );
  }

  async updateGrowUpRecords(
    growUpRecordID: string,
    updateGrowUpRecordDto: UpdateGrowUpRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_GROW_UP_RECORDS },
        { growUpRecordID, updateGrowUpRecordDto },
      ),
    );
  }

  async deleteGrowUpRecords(growUpRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_GROW_UP_RECORDS },
        growUpRecordID,
      ),
    );
  }

  async getVaccinationRecords(childID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_VACCINATION_RECORDS },
        childID,
      ),
    );
  }

  async getOneVaccinationRecord(vaccinationRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_VACCINATION_RECORD },
        vaccinationRecordID,
      ),
    );
  }

  async createVaccinationRecords(
    createVaccinationRecordDto: CreateVaccinationRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_VACCINATION_RECORDS },
        createVaccinationRecordDto,
      ),
    );
  }

  async updateVaccinationRecords(
    vaccinationRecordID: string,
    updateVaccinationRecordDto: UpdateVaccinationRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_VACCINATION_RECORDS },
        { vaccinationRecordID, updateVaccinationRecordDto },
      ),
    );
  }

  async deleteVaccinationRecords(vaccinationRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELTE_VACCINATION_RECORDS },
        vaccinationRecordID,
      ),
    );
  }

  async getChildDiarys(childID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_CHILD_DIARIES },
        childID,
      ),
    );
  }

  async getOneChildDiary(childDiaryID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_CHILD_DIARY },
        childDiaryID,
      ),
    );
  }

  async createChildDiaries(createChildDiaryDto: CreateChildDiaryDto) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_CHILD_DIARIES },
        createChildDiaryDto,
      ),
    );
  }

  async updateChildDiarys(
    childDiaryID: string,
    updateChildDiaryDto: UpdateChildDiaryDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_CHILD_DIARIES },
        { childDiaryID, updateChildDiaryDto },
      ),
    );
  }

  async deleteChildDiarys(childDiaryID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_CHILD_DIARIES },
        childDiaryID,
      ),
    );
  }

  async getSleepingRecords(childDiaryID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_SLEEPING_RECORDS },
        childDiaryID,
      ),
    );
  }

  async getOneSleepingRecord(sleepingRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_SLEEPING_RECORD },
        sleepingRecordID,
      ),
    );
  }

  async createSleepingRecords(
    createSleepingRecordDto: CreateSleepingRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_SLEEPING_RECORDS },
        createSleepingRecordDto,
      ),
    );
  }

  async updateSleepingRecords(
    sleepingRecordID: string,
    updateSleepingRecordDto: UpdateSleepingRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_SLEEPING_RECORDS },
        { sleepingRecordID, updateSleepingRecordDto },
      ),
    );
  }

  async deleteSleepingRecords(sleepingRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_SLEEPING_RECORDS },
        sleepingRecordID,
      ),
    );
  }

  async getDiaperingRecords(childDiaryID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_DIAPERING_RECORDS_OF_DAY },
        childDiaryID,
      ),
    );
  }

  async getOneDiaperingRecord(diaperingRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_DIAPERING_RECORD },
        diaperingRecordID,
      ),
    );
  }

  async createDiaperingRecords(
    createDiaperingRecordDto: CreateDiaperingRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_DIAPERING_RECORDS_OF_DAY },
        createDiaperingRecordDto,
      ),
    );
  }

  async updateDiaperingRecords(
    diaperingRecordID: string,
    updateDiaperingRecordDto: UpdateDiaperingRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_DIAPERING_RECORDS_OF_DAY },
        { diaperingRecordID, updateDiaperingRecordDto },
      ),
    );
  }

  async deleteDiaperingRecords(diaperingRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_DIAPERING_RECORDS_OF_DAY },
        diaperingRecordID,
      ),
    );
  }

  async getEatingRecords(childDiaryID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_EATING_RECORDS },
        childDiaryID,
      ),
    );
  }

  async getOneEatingRecord(eatingRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_EATING_RECORD },
        eatingRecordID,
      ),
    );
  }

  async createEatingRecords(createEatingRecordDto: CreateEatingRecordDto) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_EATING_RECORDS },
        createEatingRecordDto,
      ),
    );
  }

  async updateEatingRecords(
    eatingRecordID: string,
    updateEatingRecordDto: UpdateEatingRecordDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_EATING_RECORDS },
        { eatingRecordID, updateEatingRecordDto },
      ),
    );
  }

  async deleteEatingRecords(eatingRecordID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_EATING_RECORDS },
        eatingRecordID,
      ),
    );
  }

  async getDailyMoments(childDiaryID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_DAILY_MOMENTS },
        childDiaryID,
      ),
    );
  }

  async getOneDailyMoment(dailyMomentID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_DAILY_MOMENT },
        dailyMomentID,
      ),
    );
  }

  async createDailyMoments(
    createDailyMomentDto: CreateDailyMomentDto,
    files: Array<Express.Multer.File>,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.CREATE_DAILY_MOMENTS },
        {
          createDailyMomentDto: createDailyMomentDto,
          files: files,
        },
      ),
    );
  }

  async updateDailyMoments(
    dailyMomentID: string,
    updateDailyMomentDto: UpdateDailyMomentDto,
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_DAILY_MOMENTS },
        { dailyMomentID, updateDailyMomentDto },
      ),
    );
  }

  async deleteDailyMoments(dailyMomentID: string) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.DELETE_DAILY_MOMENTS },
        dailyMomentID,
      ),
    );
  }

  async applyListRecommendedVaccination(
    childID: string,
    listRecommendVaccinationID: string[],
  ) {
    return await firstValueFrom(
      this.childrenClient.send(
        { cmd: CHILDREN_SERVICE_PATTERNS.APPLY_INJECTION_RECOMMENDATION },
        { childID, listRecommendVaccinationID },
      ),
    );
  }
}
