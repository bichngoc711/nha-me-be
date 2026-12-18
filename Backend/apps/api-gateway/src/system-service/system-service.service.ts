import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, ClientOptions } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { SYSTEM_SERVICE } from './constants.js';
import { SYSTEM_SERVICE_PATTERNS } from '@app/contracts/system-service/service.patterns.js';
import { CreateApplicationVersionDto } from '@app/contracts/system-service/DTOs/create-application-version.dto.js';
import { UpdateApplicationVersionDto } from '@app/contracts/system-service/DTOs/update-application-version.dto.js';

@Injectable()
export class SystemServiceService {
  constructor(
    @Inject(SYSTEM_SERVICE)
    private readonly systemClient: ClientProxy,
  ) {}

  async getChildrenServiceOptions(): Promise<ClientOptions> {
    const clientOptions: ClientOptions = await firstValueFrom(
      this.systemClient.send(
        { cmd: SYSTEM_SERVICE_PATTERNS.GET_CHILDREN_SERVICE_OPTIONS },
        {},
      ),
    );

    return clientOptions;
  }

  async getMedicalReferencedServiceOptions(): Promise<ClientOptions> {
    const clientOptions: ClientOptions = await firstValueFrom(
      this.systemClient.send(
        {
          cmd: SYSTEM_SERVICE_PATTERNS.GET_MEDICAL_REFERENCED_SERVICE_OPTIONS,
        },
        {},
      ),
    );

    return clientOptions;
  }

  async getMothersServiceOptions(): Promise<ClientOptions> {
    const clientOptions: ClientOptions = await firstValueFrom(
      this.systemClient.send(
        { cmd: SYSTEM_SERVICE_PATTERNS.GET_MOTHERS_SERVICE_OPTIONS },
        {},
      ),
    );

    return clientOptions;
  }

  async getNotificationsServiceOptions(): Promise<ClientOptions> {
    const clientOptions: ClientOptions = await firstValueFrom(
      this.systemClient.send(
        {
          cmd: SYSTEM_SERVICE_PATTERNS.GET_NOTIFICATIONS_SERVICE_OPTIONS,
        },
        {},
      ),
    );

    return clientOptions;
  }

  async getSocialMediaServiceOptions(): Promise<ClientOptions> {
    const clientOptions: ClientOptions = await firstValueFrom(
      this.systemClient.send(
        {
          cmd: SYSTEM_SERVICE_PATTERNS.GET_SOCIAL_MEDIA_SERVICE_OPTIONS,
        },
        {},
      ),
    );

    return clientOptions;
  }

  async getUsersServiceOptions(): Promise<ClientOptions> {
    const clientOptions: ClientOptions = await firstValueFrom(
      this.systemClient.send(
        { cmd: SYSTEM_SERVICE_PATTERNS.GET_USERS_SERVICE_OPTIONS },
        {},
      ),
    );

    return clientOptions;
  }

  async getLatestApplicationVersion(){
    return await firstValueFrom(this.systemClient.send({cmd: SYSTEM_SERVICE_PATTERNS.GET_LASTEST_APPLICATION_VERSION}, {}));
  }

  async getOneApplicationVersion(applicationVersionID: string){
    return await firstValueFrom(this.systemClient.send({cmd: SYSTEM_SERVICE_PATTERNS.GET_APPLICATION_VERSION_NOTE}, applicationVersionID));
  }

  async createApplicationVersion(createApplicationVersionDto: CreateApplicationVersionDto){
    return await firstValueFrom(this.systemClient.send({cmd: SYSTEM_SERVICE_PATTERNS.CREATE_NEW_APPLICATION_VERSIONS}, createApplicationVersionDto));
  }

  async updateApplicationVersion(applicationVersionID: string, updateApplicationVersionDto: UpdateApplicationVersionDto){
    return await firstValueFrom(this.systemClient.send({cmd: SYSTEM_SERVICE_PATTERNS.UPDATE_APPLICATION_VERSION}, {applicationVersionID, updateApplicationVersionDto}));
  }

  async deleteApplicationVersion(applicationVersionID: string){
    return await firstValueFrom(this.systemClient.send({cmd: SYSTEM_SERVICE_PATTERNS.DELETE_APPLICATION_VERSION}, applicationVersionID));
  }
}
