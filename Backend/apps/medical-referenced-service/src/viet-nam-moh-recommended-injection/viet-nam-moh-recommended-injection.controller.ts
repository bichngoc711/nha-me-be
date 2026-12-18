import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { VietNamMohRecommendedInjectionService } from './viet-nam-moh-recommended-injection.service.js';
import { CreateVietNamMohRecommendedInjectionDto } from '../../../../libs/contracts/src/medical-referenced-service/vietnamMOH-recommended-injection/dto/create-viet-nam-moh-recommended-injection.dto.js';
import { UpdateVietNamMohRecommendedInjectionDto } from '../../../../libs/contracts/src/medical-referenced-service/vietnamMOH-recommended-injection/dto/update-viet-nam-moh-recommended-injection.dto.js';
import { MEDICAL_REFERENCED_SERVICE_PATTERNS } from '@app/contracts/medical-referenced-service/medical-service.patterns.js';

@Controller()
export class VietNamMohRecommendedInjectionController {
  constructor(
    private readonly vietNamMohRecommendedInjectionService: VietNamMohRecommendedInjectionService,
  ) {}

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async getVietNamMOHVaccineRecommendations() {
    return this.vietNamMohRecommendedInjectionService.getVietNamMOHInjectionRecommendations();
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.CREATE_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async createVietNamMOHVaccineRecommendations(
    @Payload()
    createVietNamMohRecommendedInjectionDto: CreateVietNamMohRecommendedInjectionDto,
  ) {
    return this.vietNamMohRecommendedInjectionService.createVietNamMOHInjectionRecommendations(
      createVietNamMohRecommendedInjectionDto,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.MODIFY_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async updateVietNamMOHVaccineRecommendations(
    @Payload()
    {
      injectionRecommendationID,
      updateVietNamMohRecommendedInjectionDto,
    }: {
      injectionRecommendationID: string;
      updateVietNamMohRecommendedInjectionDto: UpdateVietNamMohRecommendedInjectionDto;
    },
  ) {
    return this.vietNamMohRecommendedInjectionService.updateVietNamMOHInjectionRecommendations(
      injectionRecommendationID,
      updateVietNamMohRecommendedInjectionDto,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.DELETE_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async deleteVietNamMOHVaccineRecommendations(
    @Payload() injectionRecommendationID: string,
  ) {
    return this.vietNamMohRecommendedInjectionService.deleteVietNamMOHInjectionRecommendations(
      injectionRecommendationID,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async getVietNamMOHInjectionRecommendations() {
    return this.vietNamMohRecommendedInjectionService.getVietNamMOHInjectionRecommendations();
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.CREATE_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async createVietNamMOHInjectionRecommendations(
    @Payload()
    createVietNamMohRecommendedInjectionDto: CreateVietNamMohRecommendedInjectionDto,
  ) {
    return this.vietNamMohRecommendedInjectionService.createVietNamMOHInjectionRecommendations(
      createVietNamMohRecommendedInjectionDto,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.MODIFY_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async updateVietNamMOHInjectionRecommendations(
    @Payload()
    {
      injectionRecommendationID,
      updateVietNamMohRecommendedInjectionDto,
    }: {
      injectionRecommendationID: string;
      updateVietNamMohRecommendedInjectionDto: UpdateVietNamMohRecommendedInjectionDto;
    },
  ) {
    return this.vietNamMohRecommendedInjectionService.updateVietNamMOHInjectionRecommendations(
      injectionRecommendationID,
      updateVietNamMohRecommendedInjectionDto,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.DELETE_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
  })
  async deleteVietNamMOHInjectionRecommendations(
    @Payload() injectionRecommendationID: string,
  ) {
    return this.vietNamMohRecommendedInjectionService.deleteVietNamMOHInjectionRecommendations(
      injectionRecommendationID,
    );
  }

  @MessagePattern({
    cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_LIST_VACCINE_RECOMMENDED,
  })
  async getListVaccinationByListID(@Payload() listVaccinationID: string[]) {
    return this.vietNamMohRecommendedInjectionService.getListVaccinationRecommended(
      listVaccinationID,
    );
  }
}
