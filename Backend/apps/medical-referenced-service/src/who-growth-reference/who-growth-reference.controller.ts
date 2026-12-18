import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { WhoGrowthReferenceService } from './who-growth-reference.service.js';
import { CreateWhoGrowthReferenceDto } from '../../../../libs/contracts/src/medical-referenced-service/who-growth-reference/dto/create-who-growth-reference.dto.js';
import { UpdateWhoGrowthReferenceDto } from '../../../../libs/contracts/src/medical-referenced-service/who-growth-reference/dto/update-who-growth-reference.dto.js';
import { MEDICAL_REFERENCED_SERVICE_PATTERNS } from '@app/contracts/medical-referenced-service/medical-service.patterns.js';
import { Gender } from '@app/contracts/medical-referenced-service/medical-service.enums.js';

@Controller()
export class WhoGrowthReferenceController {
  constructor(
    private readonly whoGrowthReferenceService: WhoGrowthReferenceService,
  ) {}

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_WHO_GROWTH_REFERENCEDS,
  })
  async getWHOGrowthReferences(@Payload() gender: Gender) {
    return this.whoGrowthReferenceService.getWHOGrowthReferences(gender);
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.CREATE_WHO_GROWTH_REFERENCEDS,
  })
  async createWHOGrowthReferences(
    @Payload() createWhoGrowthReferenceDto: CreateWhoGrowthReferenceDto,
  ) {
    return this.whoGrowthReferenceService.createWHOGrowthReferences(
      createWhoGrowthReferenceDto,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.MOODIFY_WHO_GROWTH_REFERENCEDS,
  })
  async updateWHOGrowthReferences(
    @Payload()
    {
      growthReferenceID,
      updateWhoGrowthReferenceDto,
    }: {
      growthReferenceID: string;
      updateWhoGrowthReferenceDto: UpdateWhoGrowthReferenceDto;
    },
  ) {
    return this.whoGrowthReferenceService.updateWHOGrowthReferences(
      growthReferenceID,
      updateWhoGrowthReferenceDto,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.DELTE_WHO_GROWTH_REFERENCEDS,
  })
  async deleteWHOGrowthReferences(@Payload() growthReferenceID: string) {
    return this.whoGrowthReferenceService.deleteWHOGrowthReferences(
      growthReferenceID,
    );
  }
}
