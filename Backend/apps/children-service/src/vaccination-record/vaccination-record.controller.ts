import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { VaccinationRecordService } from './vaccination-record.service.js';
import { CreateVaccinationRecordDto } from '../../../../libs/contracts/src/children-service/vaccination-record/dto/create-vaccination-record.dto.js';
import { UpdateVaccinationRecordDto } from '../../../../libs/contracts/src/children-service/vaccination-record/dto/update-vaccination-record.dto.js';
import { CHILDREN_SERVICE_PATTERNS } from '@app/contracts/children-service/children-service.patterns.js';

@Controller()
export class VaccinationRecordController {
  constructor(
    private readonly vaccinationRecordService: VaccinationRecordService,
  ) {}

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_VACCINATION_RECORDS })
  async getVaccinationRecords(@Payload() childID: string) {
    return this.vaccinationRecordService.getVaccinationRecords(childID);
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.GET_ONE_VACCINATION_RECORD })
  async getOneVaccinationRecord(@Payload() vaccinationRecordID: string) {
    return this.vaccinationRecordService.getOneVaccinationRecord(
      vaccinationRecordID,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.CREATE_VACCINATION_RECORDS })
  async createVaccinationRecords(
    @Payload() createVaccinationRecordDto: CreateVaccinationRecordDto,
  ) {
    return this.vaccinationRecordService.createVaccinationRecords(
      createVaccinationRecordDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.MODIFY_VACCINATION_RECORDS })
  async updateVaccinationRecords(
    @Payload()
    {
      vaccinationRecordID,
      updateVaccinationRecordDto,
    }: {
      vaccinationRecordID: string;
      updateVaccinationRecordDto: UpdateVaccinationRecordDto;
    },
  ) {
    return this.vaccinationRecordService.updateVaccinationRecords(
      vaccinationRecordID,
      updateVaccinationRecordDto,
    );
  }

  @MessagePattern({ cmd: CHILDREN_SERVICE_PATTERNS.DELTE_VACCINATION_RECORDS })
  async deleteVaccinationRecords(@Payload() vaccinationRecordID: string) {
    return this.vaccinationRecordService.deleteVaccinationRecords(
      vaccinationRecordID,
    );
  }

  @MessagePattern({
    cmd: CHILDREN_SERVICE_PATTERNS.APPLY_INJECTION_RECOMMENDATION,
  })
  async applyInjectionRecommendation(
    @Payload()
    {
      childID,
      listRecommendVaccinationID,
    }: {
      childID: string;
      listRecommendVaccinationID: string[];
    },
  ) {
    return this.vaccinationRecordService.applyInjectionRecommendation(
      childID,
      listRecommendVaccinationID,
    );
  }
}
