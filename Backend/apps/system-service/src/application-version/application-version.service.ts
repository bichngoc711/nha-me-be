import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateApplicationVersionDto } from '@app/contracts/system-service/DTOs/create-application-version.dto.js';
import { UpdateApplicationVersionDto } from '@app/contracts/system-service/DTOs/update-application-version.dto.js';
import { ApplicationVersion } from './entities/application-version.entity.js';

@Injectable()
export class ApplicationVersionService {
  constructor(
    @InjectRepository(ApplicationVersion)
    private readonly applicationVersionRepository: Repository<ApplicationVersion>,
  ){}

  async getLatestApplicationVersion() {
    return this.applicationVersionRepository.findOne({
      order: { major: 'DESC', minor: 'DESC', patch: 'DESC' },
      relations: { applicationVersionNotes: true },
    });
  }

  async getOneApplicationVersion(applicationVersionID: string) {
    const version = await this.applicationVersionRepository.findOne({
      where: { ID: applicationVersionID },
      relations: { applicationVersionNotes: true },
    });
    if (!version) {
      throw new NotFoundException(`Application version ${applicationVersionID} was not found`);
    }
    return version;
  }

  async createApplicationVersion(createApplicationVersionDto: CreateApplicationVersionDto) {
    return this.applicationVersionRepository.save(createApplicationVersionDto);
  }

  async updateApplicationVersion(
    applicationVersionID: string,
    updateApplicationVersionDto: UpdateApplicationVersionDto,
  ) {
    const version = await this.applicationVersionRepository.findOneBy({
      ID: applicationVersionID,
    });
    if (!version) {
      throw new NotFoundException(`Application version ${applicationVersionID} was not found`);
    }

    Object.assign(version, updateApplicationVersionDto, { ID: applicationVersionID });
    return this.applicationVersionRepository.save(version);
  }

  async deleteApplicationVersion(applicationVersionID: string) {
    const result = await this.applicationVersionRepository.delete({
      ID: applicationVersionID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(`Application version ${applicationVersionID} was not found`);
    }
    return result;
  }
}
