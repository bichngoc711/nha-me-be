import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ApplicationVersionService } from './application-version.service.js';
import { CreateApplicationVersionDto } from '@app/contracts/system-service/DTOs/create-application-version.dto.js';
import { UpdateApplicationVersionDto } from '@app/contracts/system-service/DTOs/update-application-version.dto.js';
import { SYSTEM_SERVICE_PATTERNS } from '@app/contracts/system-service/service.patterns.js';

@Controller()
export class ApplicationVersionController {
  constructor(
    private readonly applicationVersionService: ApplicationVersionService,
  ) {}

	@MessagePattern({cmd: SYSTEM_SERVICE_PATTERNS.GET_LASTEST_APPLICATION_VERSION})
	async getLatestApplicationVersion(){
		return this.applicationVersionService.getLatestApplicationVersion();
	}

	@MessagePattern({cmd: SYSTEM_SERVICE_PATTERNS.GET_APPLICATION_VERSION_NOTE})
	async getOneApplicationVersion(
	@Payload() applicationVersionID: string
	){
	return this.applicationVersionService.getOneApplicationVersion(applicationVersionID);
	}

	@MessagePattern({cmd: SYSTEM_SERVICE_PATTERNS.CREATE_NEW_APPLICATION_VERSIONS})
	async createApplicationVersion(
		@Payload() createApplicationVersionDto: CreateApplicationVersionDto
	){
		return this.applicationVersionService.createApplicationVersion(createApplicationVersionDto);
	}

	@MessagePattern({cmd: SYSTEM_SERVICE_PATTERNS.UPDATE_APPLICATION_VERSION})
	async updateApplicationVersion(
		@Payload() {applicationVersionID, updateApplicationVersionDto}: {
			applicationVersionID: string;
			updateApplicationVersionDto: UpdateApplicationVersionDto;
		}
	){
		return this.applicationVersionService.updateApplicationVersion(
			applicationVersionID,
			updateApplicationVersionDto,
		);
	}

	@MessagePattern({cmd: SYSTEM_SERVICE_PATTERNS.DELETE_APPLICATION_VERSION})
	async deleteApplicationVersion(
		@Payload() applicationVersionID: string
	){
		return this.applicationVersionService.deleteApplicationVersion(applicationVersionID);
	}
}
