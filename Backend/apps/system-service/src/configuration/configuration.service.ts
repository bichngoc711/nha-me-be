import { Injectable, NotFoundException } from '@nestjs/common';
import { ClientOptions, Transport } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Configuration, Services } from './entities/configuration.entity.js';

@Injectable()
export class ConfigurationService {
  constructor(
    @InjectRepository(Configuration)
    private readonly configurationRepository: Repository<Configuration>,
  ) {}

  async getChildrenServiceOptions(): Promise<ClientOptions> {
    const serviceConfiguration = await this.configurationRepository.findOneBy({
      name: Services.CHILDREN_SERVICE,
    });
    if (!serviceConfiguration) {
      throw new NotFoundException(`Configuration for ${Services.CHILDREN_SERVICE} was not found`);
    }

    return {
      transport: Transport.TCP,
      options: {
        host: serviceConfiguration?.host,
        port: serviceConfiguration?.port,
      },
    };
  }

  async getMedicalReferencedServiceOptions(): Promise<ClientOptions> {
    const serviceConfiguration = await this.configurationRepository.findOneBy({
      name: Services.MEDICAL_REFERENCED_SERVICE,
    });
    if (!serviceConfiguration) {
      throw new NotFoundException(`Configuration for ${Services.MEDICAL_REFERENCED_SERVICE} was not found`);
    }

    return {
      transport: Transport.TCP,
      options: {
        host: serviceConfiguration?.host,
        port: serviceConfiguration?.port,
      },
    };
  }

  async getMothersServiceOptions(): Promise<ClientOptions> {
    const serviceConfiguration = await this.configurationRepository.findOneBy({
      name: Services.MOTHERS_SERVICE,
    });
    if (!serviceConfiguration) {
      throw new NotFoundException(`Configuration for ${Services.MOTHERS_SERVICE} was not found`);
    }

    return {
      transport: Transport.TCP,
      options: {
        host: serviceConfiguration?.host,
        port: serviceConfiguration?.port,
      },
    };
  }

  async getNotificationsServiceOptions(): Promise<ClientOptions> {
    const serviceConfiguration = await this.configurationRepository.findOneBy({
      name: Services.NOTIFICATIONS_SERVICE,
    });
    if (!serviceConfiguration) {
      throw new NotFoundException(`Configuration for ${Services.NOTIFICATIONS_SERVICE} was not found`);
    }

    return {
      transport: Transport.TCP,
      options: {
        host: serviceConfiguration?.host,
        port: serviceConfiguration?.port,
      },
    };
  }

  async getSocialMediaServiceOptions(): Promise<ClientOptions> {
    const serviceConfiguration = await this.configurationRepository.findOneBy({
      name: Services.SOCIAL_MEDIA_SERVICE,
    });
    if (!serviceConfiguration) {
      throw new NotFoundException(`Configuration for ${Services.SOCIAL_MEDIA_SERVICE} was not found`);
    }

    return {
      transport: Transport.TCP,
      options: {
        host: serviceConfiguration?.host,
        port: serviceConfiguration?.port,
      },
    };
  }

  async getUsersServiceOptions(): Promise<ClientOptions> {
    const serviceConfiguration = await this.configurationRepository.findOneBy({
      name: Services.USERS_SERVICE,
    });
    if (!serviceConfiguration) {
      throw new NotFoundException(`Configuration for ${Services.USERS_SERVICE} was not found`);
    }

    return {
      transport: Transport.TCP,
      options: {
        host: serviceConfiguration?.host,
        port: serviceConfiguration?.port,
      },
    };
  }
}
