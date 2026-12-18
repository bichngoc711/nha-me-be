import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateGrowUpRecordDto } from '../../../../libs/contracts/src/children-service/grow-up-record/dto/create-grow-up-record.dto.js';
import { UpdateGrowUpRecordDto } from '../../../../libs/contracts/src/children-service/grow-up-record/dto/update-grow-up-record.dto.js';
import { GrowUpRecord } from './entities/grow-up-record.entity.js';

@Injectable()
export class GrowUpRecordService {
  constructor(
    @InjectRepository(GrowUpRecord)
    private readonly growUpRecordRepository: Repository<GrowUpRecord>,
  ) {}

  async getGrowUpRecords(childID: string) {
    return this.growUpRecordRepository.findBy({ childID: childID });
  }

  async getOneGrowUpRecord(growUpRecordID: string) {
    const record = await this.growUpRecordRepository.findOneBy({
      ID: growUpRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Growth record ${growUpRecordID} was not found`,
      );
    }
    return record;
  }

  async createGrowUpRecords(createGrowUpRecordDto: CreateGrowUpRecordDto) {
    return this.growUpRecordRepository.save(createGrowUpRecordDto);
  }

  async updateGrowUpRecords(
    growUpRecordID: string,
    updateGrowUpRecordDto: UpdateGrowUpRecordDto,
  ) {
    const record = await this.growUpRecordRepository.findOneBy({
      ID: growUpRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Growth record ${growUpRecordID} was not found`,
      );
    }
    Object.assign(record, updateGrowUpRecordDto, { ID: growUpRecordID });
    return this.growUpRecordRepository.save(record);
  }

  async deleteGrowUpRecords(growUpRecordID: string) {
    const result = await this.growUpRecordRepository.delete({
      ID: growUpRecordID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Growth record ${growUpRecordID} was not found`,
      );
    }
    return result;
  }
}
