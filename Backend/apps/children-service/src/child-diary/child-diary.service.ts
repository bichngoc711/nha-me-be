import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateChildDiaryDto } from '../../../../libs/contracts/src/children-service/child-diary/dto/create-child-diary.dto.js';
import { UpdateChildDiaryDto } from '../../../../libs/contracts/src/children-service/child-diary/dto/update-child-diary.dto.js';
import { CreateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/create-daily-moment.dto.js';
import { CreateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-diapering-record.dto.js';
import { CreateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-eating-record.dto.js';
import { CreateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-sleeping-record.dto.js';
import { UpdateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/update-daily-moment.dto.js';
import { UpdateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-diapering-record.dto.js';
import { UpdateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-eating-record.dto.js';
import { UpdateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-sleeping-record.dto.js';
import { ChildDiary } from './entities/child-diary.entity.js';
import { DailyMoment } from './entities/daily-moment.entity.js';
import { DiaperingRecord } from './entities/diapering-record.entity.js';
import { EatingRecord } from './entities/eating-record.entity.js';
import { SleepingRecord } from './entities/sleeping-record.entity.js';
import { MomentImage } from './entities/moment-image.entity.js';
import { CloudinaryService } from '../child/cloundinary/cloudinary.service.js';

@Injectable()
export class ChildDiaryService {
  constructor(
    @InjectRepository(ChildDiary)
    private readonly childDiaryRepository: Repository<ChildDiary>,
    @InjectRepository(SleepingRecord)
    private readonly sleepingRecordRepository: Repository<SleepingRecord>,
    @InjectRepository(DiaperingRecord)
    private readonly diaperingRecordRepository: Repository<DiaperingRecord>,
    @InjectRepository(EatingRecord)
    private readonly eatingRecordRepository: Repository<EatingRecord>,
    @InjectRepository(DailyMoment)
    private readonly dailyMomentRepository: Repository<DailyMoment>,
    @InjectRepository(MomentImage)
    private readonly momentImageRepository: Repository<MomentImage>,
    private readonly dataSource: DataSource,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async getChildDiarys(childID: string) {
    return this.childDiaryRepository.findBy({ childID });
  }

  async getOneChildDiary(childDiaryID: string) {
    const diary = await this.childDiaryRepository.findOneBy({
      ID: childDiaryID,
      dailyMoments: {
        momentImages: true,
      },
      diaperingRecords: true,
      eatingRecords: true,
      sleepingRecords: true,
    });
    if (!diary) {
      throw new NotFoundException(`Child diary ${childDiaryID} was not found`);
    }

    return diary;
  }

  async createChildDiaries(createChildDiaryDto: CreateChildDiaryDto) {
    return this.childDiaryRepository.save(createChildDiaryDto);
  }

  async updateChildDiarys(
    childDiaryId: string,
    updateChildDiaryDto: UpdateChildDiaryDto,
  ) {
    const diary = await this.childDiaryRepository.findOneBy({
      ID: childDiaryId,
    });
    if (!diary) {
      throw new NotFoundException(`Child diary ${childDiaryId} was not found`);
    }

    Object.assign(diary, updateChildDiaryDto);
    diary.ID = childDiaryId;
    return this.childDiaryRepository.save(diary);
  }

  async deleteChildDiarys(childDiaryID: string) {
    const result = await this.childDiaryRepository.delete({ ID: childDiaryID });
    if (result.affected === 0) {
      throw new NotFoundException(`Child diary ${childDiaryID} was not found`);
    }
    return result;
  }

  async getSleepingRecords(childDiaryID: string) {
    return this.sleepingRecordRepository.findBy({ childDiaryID: childDiaryID });
  }

  async getOneSleepingRecord(sleepingRecordID: string) {
    const record = await this.sleepingRecordRepository.findOneBy({
      ID: sleepingRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Sleeping record ${sleepingRecordID} was not found`,
      );
    }
    return record;
  }

  async createSleepingRecords(
    createSleepingRecordDto: CreateSleepingRecordDto,
  ) {
    return this.sleepingRecordRepository.save(createSleepingRecordDto);
  }

  async updateSleepingRecords(
    sleepingRecordID: string,
    updateSleepingRecordDto: UpdateSleepingRecordDto,
  ) {
    const record = await this.sleepingRecordRepository.findOneBy({
      ID: sleepingRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Sleeping record ${sleepingRecordID} was not found`,
      );
    }
    Object.assign(record, updateSleepingRecordDto, { ID: sleepingRecordID });
    return this.sleepingRecordRepository.save(record);
  }

  async deleteSleepingRecords(sleepingRecordID: string) {
    const result = await this.sleepingRecordRepository.delete({
      ID: sleepingRecordID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Sleeping record ${sleepingRecordID} was not found`,
      );
    }
    return result;
  }

  async getDiaperingRecords(childDiaryID: string) {
    return this.diaperingRecordRepository.findBy({
      childDiaryID: childDiaryID,
    });
  }

  async getOneDiaperingRecord(diaperingRecordID: string) {
    const record = await this.diaperingRecordRepository.findOneBy({
      ID: diaperingRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Diapering record ${diaperingRecordID} was not found`,
      );
    }
    return record;
  }

  async createDiaperingRecords(
    createDiaperingRecordDto: CreateDiaperingRecordDto,
  ) {
    return this.diaperingRecordRepository.save(createDiaperingRecordDto);
  }

  async updateDiaperingRecords(
    diaperingRecordID: string,
    updateDiaperingRecordDto: UpdateDiaperingRecordDto,
  ) {
    const record = await this.diaperingRecordRepository.findOneBy({
      ID: diaperingRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Diapering record ${diaperingRecordID} was not found`,
      );
    }
    Object.assign(record, updateDiaperingRecordDto, { ID: diaperingRecordID });
    return this.diaperingRecordRepository.save(record);
  }

  async deleteDiaperingRecords(diaperingRecordID: string) {
    const result = await this.diaperingRecordRepository.delete({
      ID: diaperingRecordID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Diapering record ${diaperingRecordID} was not found`,
      );
    }
    return result;
  }

  async getEatingRecords(childDiaryID: string) {
    return this.eatingRecordRepository.findBy({ childDiaryID: childDiaryID });
  }

  async getOneEatingRecord(eatingRecordID: string) {
    const record = await this.eatingRecordRepository.findOneBy({
      ID: eatingRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Eating record ${eatingRecordID} was not found`,
      );
    }
    return record;
  }

  async createEatingRecords(createEatingRecordDto: CreateEatingRecordDto) {
    return this.eatingRecordRepository.save(createEatingRecordDto);
  }

  async updateEatingRecords(
    eatingRecordID: string,
    updateEatingRecordDto: UpdateEatingRecordDto,
  ) {
    const record = await this.eatingRecordRepository.findOneBy({
      ID: eatingRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Eating record ${eatingRecordID} was not found`,
      );
    }
    Object.assign(record, updateEatingRecordDto, { ID: eatingRecordID });
    return this.eatingRecordRepository.save(record);
  }

  async deleteEatingRecords(eatingRecordID: string) {
    const result = await this.eatingRecordRepository.delete({
      ID: eatingRecordID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Eating record ${eatingRecordID} was not found`,
      );
    }
    return result;
  }

  async getDailyMoments(childDiaryID: string) {
    return this.dailyMomentRepository.findBy({
      childDiaryID: childDiaryID,
      momentImages: true,
    });
  }

  async getOneDailyMoment(dailyMomentID: string) {
    const moment = await this.dailyMomentRepository.findOneBy({
      ID: dailyMomentID,
      momentImages: true,
    });
    if (!moment) {
      throw new NotFoundException(
        `Daily moment ${dailyMomentID} was not found`,
      );
    }
    return moment;
  }

  async createDailyMoments(
    createDailyMomentDto: CreateDailyMomentDto,
    listImageFile: Array<Express.Multer.File>,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const listCreateMomentImage =
        createDailyMomentDto.listCreateMomentImageDto;
      delete createDailyMomentDto.listCreateMomentImageDto;

      const dailyMoment = new DailyMoment();
      Object.assign(dailyMoment, createDailyMomentDto);

      const listUploadedImage = listImageFile.map(async (imageFile) => {
        return await this.cloudinaryService.uploadFileToCloudinary(imageFile);
      });

      const result = await queryRunner.manager.save(dailyMoment);

      const listMomentImage = await Promise.all(
        listUploadedImage.map(async (uploadedImage, idx) => {
          const momentImage = new MomentImage();
          const uploadedResult = await uploadedImage;

          momentImage.URL = uploadedResult.url;
          momentImage.imagePublicID = uploadedResult.public_id;
          momentImage.dailyMomentID = result.ID;
          momentImage.description = listCreateMomentImage![idx].description;

          return momentImage;
        }),
      );

      if (listMomentImage) {
        await queryRunner.manager.save(listMomentImage);
      }

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateDailyMoments(
    dailyMomentID: string,
    updateDailyMomentDto: UpdateDailyMomentDto,
  ) {
    const moment = await this.dailyMomentRepository.findOneBy({
      ID: dailyMomentID,
    });
    if (!moment) {
      throw new NotFoundException(
        `Daily moment ${dailyMomentID} was not found`,
      );
    }
    Object.assign(moment, updateDailyMomentDto, { ID: dailyMomentID });
    return this.dailyMomentRepository.save(moment);
  }

  async deleteDailyMoments(dailyMomentID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const listMomentImage =
        await this.getMomentImageOfOneDailyMoment(dailyMomentID);
      listMomentImage.forEach(async (momentImage) => {
        await this.cloudinaryService.deleteFileInCloudinary(
          momentImage.imagePublicID,
        );
        await queryRunner.manager.delete(MomentImage, { ID: momentImage.ID });
      });

      const result = await queryRunner.manager.delete(DailyMoment, {
        ID: dailyMomentID,
      });

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async getMomentImageOfOneDailyMoment(dailyMomentID: string) {
    return await this.momentImageRepository.findBy({
      dailyMomentID: dailyMomentID,
    });
  }
}
