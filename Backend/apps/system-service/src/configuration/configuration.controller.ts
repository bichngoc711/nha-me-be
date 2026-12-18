import { Controller } from '@nestjs/common';
import { ClientOptions, MessagePattern } from '@nestjs/microservices';
import { ConfigurationService } from './configuration.service.js';
import { SYSTEM_SERVICE_PATTERNS } from '@app/contracts/system-service/service.patterns.js';

@Controller()
export class ConfigurationController {
  constructor(private readonly configurationService: ConfigurationService) {}

  @MessagePattern({
    cmd: SYSTEM_SERVICE_PATTERNS.GET_CHILDREN_SERVICE_OPTIONS,
  })
  async getChildrenServiceOptions(): Promise<ClientOptions> {
    return await this.configurationService.getChildrenServiceOptions();
  }

  @MessagePattern({
    cmd: SYSTEM_SERVICE_PATTERNS.GET_MEDICAL_REFERENCED_SERVICE_OPTIONS,
  })
  async getMedicalReferencedServiceOptions(): Promise<ClientOptions> {
    return await this.configurationService.getMedicalReferencedServiceOptions();
  }

  @MessagePattern({
    cmd: SYSTEM_SERVICE_PATTERNS.GET_MOTHERS_SERVICE_OPTIONS,
  })
  async getMothersServiceOptions(): Promise<ClientOptions> {
    return await this.configurationService.getMothersServiceOptions();
  }

  @MessagePattern({
    cmd: SYSTEM_SERVICE_PATTERNS.GET_NOTIFICATIONS_SERVICE_OPTIONS,
  })
  async getNotificationsServiceOptions(): Promise<ClientOptions> {
    return await this.configurationService.getNotificationsServiceOptions();
  }

  @MessagePattern({
    cmd: SYSTEM_SERVICE_PATTERNS.GET_SOCIAL_MEDIA_SERVICE_OPTIONS,
  })
  async getSocialMediaServiceOptions(): Promise<ClientOptions> {
    return await this.configurationService.getSocialMediaServiceOptions();
  }

  @MessagePattern({
    cmd: SYSTEM_SERVICE_PATTERNS.GET_USERS_SERVICE_OPTIONS,
  })
  async getUsersServiceOptions(): Promise<ClientOptions> {
    return await this.configurationService.getUsersServiceOptions();
  }
}
