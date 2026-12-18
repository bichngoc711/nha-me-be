import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreateVietNamMohRecommendedInjectionDto } from '../../../../libs/contracts/src/medical-referenced-service/vietnamMOH-recommended-injection/dto/create-viet-nam-moh-recommended-injection.dto.js';
import { UpdateVietNamMohRecommendedInjectionDto } from '../../../../libs/contracts/src/medical-referenced-service/vietnamMOH-recommended-injection/dto/update-viet-nam-moh-recommended-injection.dto.js';
import { VietNamMOHRecommendedInjection } from './entities/VietNamMOH-recommended-injection.entity.js';
import { VietNamMOHRecommendedVaccine } from './entities/VietNamMOH-recommended-vaccine.entity.js';

@Injectable()
export class VietNamMohRecommendedInjectionService {
  constructor(
    @InjectRepository(VietNamMOHRecommendedInjection)
    private readonly injectionRepository: Repository<VietNamMOHRecommendedInjection>,

    @InjectRepository(VietNamMOHRecommendedVaccine)
    private readonly vaccineRepository: Repository<VietNamMOHRecommendedVaccine>,
  ) {}

  async getVietNamMOHInjectionRecommendations() {
    // Lấy toàn bộ khuyến nghị vaccine và mũi tiêm
    return await this.vaccineRepository.find({
      relations: {
        listRecommendedInjection: true,
      },
    });
  }

  async createVietNamMOHInjectionRecommendations(
    createVietNamMohRecommendedInjectionDto: CreateVietNamMohRecommendedInjectionDto,
  ) {
    const injection = new VietNamMOHRecommendedInjection();
    Object.assign(injection, createVietNamMohRecommendedInjectionDto);

    return this.injectionRepository.save(injection);
  }

  async updateVietNamMOHInjectionRecommendations(
    injectionRecommendationID: string,
    updateVietNamMohRecommendedInjectionDto: UpdateVietNamMohRecommendedInjectionDto,
  ) {
    const injection = await this.injectionRepository.findOneBy({
      ID: injectionRecommendationID,
    });
    if (!injection) {
      throw new NotFoundException(
        `Injection recommendation ${injectionRecommendationID} was not found`,
      );
    }
    Object.assign(injection, updateVietNamMohRecommendedInjectionDto, {
      ID: injectionRecommendationID,
    });
    return this.injectionRepository.save(injection);
  }

  async deleteVietNamMOHInjectionRecommendations(
    injectionRecommendationID: string,
  ) {
    const result = await this.injectionRepository.delete({
      ID: injectionRecommendationID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Injection recommendation ${injectionRecommendationID} was not found`,
      );
    }
    return result;
  }

  async getListVaccinationRecommended(listVaccineID: string[]) {
    return this.vaccineRepository.find({
      where: { ID: In(listVaccineID) },
      relations: {
        listRecommendedInjection: true,
      },
    });
  }
}
