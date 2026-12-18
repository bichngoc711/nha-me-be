import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateWhoGrowthReferenceDto } from '../../../../libs/contracts/src/medical-referenced-service/who-growth-reference/dto/create-who-growth-reference.dto.js';
import { UpdateWhoGrowthReferenceDto } from '../../../../libs/contracts/src/medical-referenced-service/who-growth-reference/dto/update-who-growth-reference.dto.js';
import { Gender } from '@app/contracts/medical-referenced-service/medical-service.enums.js';
import { WHOGrowthReference } from './entities/WHO-growth-reference.entity.js';

@Injectable()
export class WhoGrowthReferenceService {
  constructor(
    @InjectRepository(WHOGrowthReference)
    private readonly growthReferenceRepository: Repository<WHOGrowthReference>,
  ) {}

  async getWHOGrowthReferences(gender: Gender) {
    return this.growthReferenceRepository.findBy({ gender: gender });
  }

  async createWHOGrowthReferences(
    createWhoGrowthReferenceDto: CreateWhoGrowthReferenceDto,
  ) {
    const growthReference = new WHOGrowthReference();
    Object.assign(growthReference, createWhoGrowthReferenceDto);

    return this.growthReferenceRepository.save(growthReference);
  }

  async updateWHOGrowthReferences(
    growthReferenceID: string,
    updateWhoGrowthReferenceDto: UpdateWhoGrowthReferenceDto,
  ) {
    const growthReference = await this.growthReferenceRepository.findOneBy({
      ID: growthReferenceID,
    });
    if (!growthReference) {
      throw new NotFoundException(
        `Growth reference ${growthReferenceID} was not found`,
      );
    }
    Object.assign(growthReference, updateWhoGrowthReferenceDto, {
      ID: growthReferenceID,
    });

    return this.growthReferenceRepository.save(growthReference);
  }

  async deleteWHOGrowthReferences(growthReferenceID: string) {
    const result = await this.growthReferenceRepository.delete({
      ID: growthReferenceID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Growth reference ${growthReferenceID} was not found`,
      );
    }
    return result;
  }
}
