import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { CreateMotherDiaryDto } from '../../../../libs/contracts/src/mothers-service/mother-diary/dto/create-mother-diary.dto.js';
import { UpdateMotherDiaryDto } from '../../../../libs/contracts/src/mothers-service/mother-diary/dto/update-mother-diary.dto.js';
import { CreateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/create-emotion-record.dto.js';
import { UpdateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/update-emotion-record.dto.js';
import { MotherDiary } from './entities/mother-diary.entity.js';
import { EmotionRecord } from './entities/emotion-record.entity.js';

@Injectable()
export class MotherDiaryService {
  constructor(
    @InjectRepository(MotherDiary)
    private readonly motherDiaryRepository: Repository<MotherDiary>,
    @InjectRepository(EmotionRecord)
    private readonly emotionRecordRepository: Repository<EmotionRecord>,
    private readonly dataSource: DataSource,
  ) {}

  async getDiary(userID: string) {
    return this.motherDiaryRepository.findBy({ userID });
  }

  async getOneDiaryDay(diaryID: string) {
    const diary = await this.motherDiaryRepository.findOneBy({ ID: diaryID });
    if (!diary) {
      throw new NotFoundException(`Diary ${diaryID} was not found`);
    }
    return diary;
  }

  async createDiaryDays(createMotherDiaryDto: CreateMotherDiaryDto) {
    // const year = createMotherDiaryDto.datetime.getFullYear();
    // const month = createMotherDiaryDto.datetime.getMonth();
    // const date = createMotherDiaryDto.datetime.getDate();

    // createMotherDiaryDto.datetime = new Date(year, month, date);

    const diary = await this.motherDiaryRepository.findBy({
      userID: createMotherDiaryDto.userID,
      datetime: createMotherDiaryDto.datetime,
    });

    if (diary != null) {
      throw new ConflictException('This day already exists');
    } else {
      const motherDiary = new MotherDiary();
      Object.assign(motherDiary, createMotherDiaryDto);

      return this.motherDiaryRepository.save(motherDiary);
    }
  }

  async updateDiaryDays(
    diaryID: string,
    updateMotherDiaryDto: UpdateMotherDiaryDto,
  ) {
    // const year = updateMotherDiaryDto.datetime!.getFullYear();
    // const month = updateMotherDiaryDto.datetime!.getMonth();
    // const date = updateMotherDiaryDto.datetime!.getDate();

    // updateMotherDiaryDto.datetime = new Date(year, month, date);

    const diary = await this.motherDiaryRepository.findBy({
      ID: Not(diaryID),
      userID: updateMotherDiaryDto.userID,
      datetime: updateMotherDiaryDto.datetime,
    });

    if (diary != null) {
      throw new ConflictException('This day already exists');
    } else {
      const updateDiary = await this.motherDiaryRepository.findOneBy({
        ID: diaryID,
      });
      if (!updateDiary) {
        throw new NotFoundException(`Diary ${diaryID} was not found`);
      }
      Object.assign(diary, updateMotherDiaryDto, { ID: diaryID });
      return this.motherDiaryRepository.save(diary);
    }
  }

  async deleteDiaryDays(motherDiaryID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(EmotionRecord, {
        motherDiaryID: motherDiaryID,
      });
      const result = await queryRunner.manager.delete(MotherDiary, {
        ID: motherDiaryID,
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

  async getOneEmotionRecord(emotionRecordID: string) {
    const record = await this.emotionRecordRepository.findOneBy({
      ID: emotionRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Emotion record ${emotionRecordID} was not found`,
      );
    }
    return record;
  }

  async createEmotionRecords(createEmotionRecordDto: CreateEmotionRecordDto) {
    const emotionRecord = new EmotionRecord();
    Object.assign(emotionRecord, createEmotionRecordDto);

    return this.emotionRecordRepository.save(emotionRecord);
  }

  async updateEmotionRecords(
    emotionRecordID: string,
    updateEmotionRecordDto: UpdateEmotionRecordDto,
  ) {
    const emotionRecord = await this.emotionRecordRepository.findOneBy({
      ID: emotionRecordID,
    });
    if (!emotionRecord) {
      throw new NotFoundException(
        `Emotion record ${emotionRecordID} was not found`,
      );
    }
    Object.assign(emotionRecord, updateEmotionRecordDto, {
      ID: emotionRecordID,
    });
    return this.emotionRecordRepository.save(emotionRecord);
  }

  async deleteEmotionRecords(emotionRecordID: string) {
    const result = await this.emotionRecordRepository.delete({
      ID: emotionRecordID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Emotion record ${emotionRecordID} was not found`,
      );
    }
    return result;
  }
}
