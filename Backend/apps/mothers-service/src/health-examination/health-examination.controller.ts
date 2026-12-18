import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { HealthExaminationService } from './health-examination.service.js';
import { CreateHealthExaminationDto } from '../../../../libs/contracts/src/mothers-service/health-examination/dto/create-health-examination.dto.js';
import { UpdateHealthExaminationDto } from '../../../../libs/contracts/src/mothers-service/health-examination/dto/update-health-examination.dto.js';
import { MOTHERS_SERVICE_PATTERNS } from '@app/contracts/mothers-service/mother-service.patterns.js';

@Controller()
export class HealthExaminationController {
  constructor(
    private readonly healthExaminationService: HealthExaminationService,
  ) {}

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.GET_HEALTH_EXAMINATIONS })
  async getHealthExaminations(@Payload() userID: string) {
    return this.healthExaminationService.getHealthExaminations(userID);
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.GET_ONE_HEALTH_EXAMINATION })
  async getOneHealthExamination(@Payload() healthExaminationID: string) {
    return this.healthExaminationService.getOneHealthExamination(
      healthExaminationID,
    );
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.CREATE_HEALTH_EXAMINATIONS })
  async createHealthExaminations(
    @Payload() createHealthExaminationDto: CreateHealthExaminationDto,
  ) {
    return this.healthExaminationService.createHealthExaminations(
      createHealthExaminationDto,
    );
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.MODIFY_HEALTH_EXAMINATIONS })
  async updateHealthExaminations(
    @Payload()
    {
      healthExaminationID,
      updateHealthExaminationDto,
    }: {
      healthExaminationID: string;
      updateHealthExaminationDto: UpdateHealthExaminationDto;
    },
  ) {
    return this.healthExaminationService.updateHealthExaminations(
      healthExaminationID,
      updateHealthExaminationDto,
    );
  }

  @MessagePattern({ cmd: MOTHERS_SERVICE_PATTERNS.DELTE_HEALTH_EXAMINATIONS })
  async deleteHealthExaminations(@Payload() healthExaminationID: string) {
    return this.healthExaminationService.deleteHealthExaminations(
      healthExaminationID,
    );
  }
}
