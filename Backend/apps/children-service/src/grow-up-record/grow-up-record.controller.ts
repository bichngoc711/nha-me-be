import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { GrowUpRecordService } from './grow-up-record.service.js';
import { CreateGrowUpRecordDto } from '../../../../libs/contracts/src/children-service/grow-up-record/dto/create-grow-up-record.dto.js';
import { UpdateGrowUpRecordDto } from '../../../../libs/contracts/src/children-service/grow-up-record/dto/update-grow-up-record.dto.js';
import { CHILDREN_SERVICE_PATTERNS } from '@app/contracts/children-service/children-service.patterns.js';

@Controller()
export class GrowUpRecordController {
  constructor(private readonly growUpRecordService: GrowUpRecordService) {}

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_GROW_UP_RECORDS })
  async getGrowUpRecords(@Payload() childID: string) {
    return this.growUpRecordService.getGrowUpRecords(childID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_GROW_UP_RECORDS })
  async getOneGrowUpRecord(@Payload() growUpRecordID: string) {
    return this.growUpRecordService.getOneGrowUpRecord(growUpRecordID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_GROW_UP_RECORDS })
  async createGrowUpRecords(
    @Payload() createGrowUpRecordDto: CreateGrowUpRecordDto,
  ) {
    return this.growUpRecordService.createGrowUpRecords(createGrowUpRecordDto);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_GROW_UP_RECORDS })
  async updateGrowUpRecords(
    @Payload()
    {
      growUpRecordID,
      updateGrowUpRecordDto,
    }: {
      growUpRecordID: string;
      updateGrowUpRecordDto: UpdateGrowUpRecordDto;
    },
  ) {
    return this.growUpRecordService.updateGrowUpRecords(
      growUpRecordID,
      updateGrowUpRecordDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELETE_GROW_UP_RECORDS })
  async deleteGrowUpRecords(@Payload() growUpRecordID: string) {
    return this.growUpRecordService.deleteGrowUpRecords(growUpRecordID);
  }
}
