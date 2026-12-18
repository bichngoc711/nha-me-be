import { Inject, Injectable } from '@nestjs/common';
import { MEDICAL_REFERENCED_SERVICE } from './constants.js';
import {
  ClientProxy,
  ClientProxyFactory,
} from '@nestjs/microservices';
import { MEDICAL_REFERENCED_SERVICE_PATTERNS } from '@app/contracts/medical-referenced-service/service.patterns.js';
import { firstValueFrom } from 'rxjs';
import { Gender } from '@app/contracts/medical-referenced-service/service.enums.js';
import { CreateVietNamMohRecommendedInjectionDto } from '@app/contracts/medical-referenced-service/vietnamMOH-recommended-injection/dto/create-viet-nam-moh-recommended-injection.dto.js';
import { UpdateVietNamMohRecommendedInjectionDto } from '@app/contracts/medical-referenced-service/vietnamMOH-recommended-injection/dto/update-viet-nam-moh-recommended-injection.dto.js';
import { CreateWhoGrowthReferenceDto } from '@app/contracts/medical-referenced-service/who-growth-reference/dto/create-who-growth-reference.dto.js';
import { UpdateWhoGrowthReferenceDto } from '@app/contracts/medical-referenced-service/who-growth-reference/dto/update-who-growth-reference.dto.js';
import { AskChatbotDto } from './dto/ask-chatbot.dto.js';

@Injectable()
export class MedicalReferencedServiceService {
  constructor(
    @Inject(MEDICAL_REFERENCED_SERVICE)
    private medicalReferencedClient: ClientProxy,
  ) {
    this.medicalReferencedClient = ClientProxyFactory.create({
      options: {
        host: process.env.MEDICAL_REFERENCED_SERVICE_HOST,
        port: Number.parseInt(process.env.MEDICAL_REFERENCED_SERVICE_PORT!),
      },
    });
  }

  async getVietNamMOHInjectionRecommendations() {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
        },
        {},
      ),
    );
  }

  async createVietNamMOHInjectionRecommendations(
    createVietNamMohRecommendedInjectionDto: CreateVietNamMohRecommendedInjectionDto,
  ) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.CREATE_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
        },
        createVietNamMohRecommendedInjectionDto,
      ),
    );
  }

  async updateVietNamMOHInjectionRecommendations(
    injectionRecommendationID: string,
    updateVietNamMohRecommendedInjectionDto: UpdateVietNamMohRecommendedInjectionDto,
  ) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.MODIFY_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
        },
        {
          injectionRecommendationID,
          updateVietNamMohRecommendedInjectionDto,
        },
      ),
    );
  }

  async deleteVietNamMOHInjectionRecommendations(
    injectionRecommendationID: string,
  ) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.DELETE_VIET_NAM_MOH_INJECTION_RECOMMENDATIONS,
        },
        injectionRecommendationID,
      ),
    );
  }

  async getWHOGrowthReferences(gender: Gender) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        { cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_WHO_GROWTH_REFERENCEDS },
        gender,
      ),
    );
  }

  async createWHOGrowthReferences(
    createWhoGrowthReferenceDto: CreateWhoGrowthReferenceDto,
  ) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.CREATE_WHO_GROWTH_REFERENCEDS,
        },
        createWhoGrowthReferenceDto,
      ),
    );
  }

  async updateWHOGrowthReferences(
    growthReferenceID: string,
    updateWhoGrowthReferenceDto: UpdateWhoGrowthReferenceDto,
  ) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.MOODIFY_WHO_GROWTH_REFERENCEDS,
        },
        {
          growthReferenceID,
          updateWhoGrowthReferenceDto,
        },
      ),
    );
  }

  async deleteWHOGrowthReferences(growthReferenceID: string) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.DELTE_WHO_GROWTH_REFERENCEDS,
        },
        growthReferenceID,
      ),
    );
  }

  async askChatbot(askChatbotDto: AskChatbotDto) {
    return await firstValueFrom(
      this.medicalReferencedClient.send(
        {
          cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.ASK_CHATBOT,
        },
        askChatbotDto,
      ),
    );
  }
}
