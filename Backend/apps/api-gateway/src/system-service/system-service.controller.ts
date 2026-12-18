import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { SystemServiceService } from './system-service.service.js';
import { CreateApplicationVersionDto } from '@app/contracts/system-service/DTOs/create-application-version.dto.js';
import { UpdateApplicationVersionDto } from '@app/contracts/system-service/DTOs/update-application-version.dto.js';

@Controller('system-service')
export class SystemServiceController {
  constructor(private readonly systemServiceService: SystemServiceService) {}

  @Get('application-versions/lastest')
  @ApiOperation({ summary: 'Get the latest application version' })
  @ApiResponse({ status: 200, description: 'Latest application version returned' })
  async getLatestApplicationVersion(){
    return this.systemServiceService.getLatestApplicationVersion();
  }

  @Get('application-versions/:versionID')
  @ApiOperation({ summary: 'Get an application version by ID' })
  @ApiParam({ name: 'versionID', description: 'Application version ID' })
  @ApiResponse({ status: 200, description: 'Application version returned' })
  async getOneApplicationVersion(
    @Param('versionID') versionID: string,
  ){
    return this.systemServiceService.getOneApplicationVersion(versionID);
  }

  @Post('application-versions')
  @ApiOperation({ summary: 'Create an application version' })
  @ApiBody({ type: CreateApplicationVersionDto })
  @ApiCreatedResponse({ description: 'Application version created' })
  async createApplicationVersion(@Body() createApplicationVersionDto: CreateApplicationVersionDto){
    return this.systemServiceService.createApplicationVersion(createApplicationVersionDto);
  }

  @Put('application-versions/:versionID')
  @ApiOperation({ summary: 'Update an application version' })
  @ApiParam({ name: 'versionID', description: 'Application version ID' })
  @ApiBody({ type: UpdateApplicationVersionDto })
  @ApiResponse({ status: 200, description: 'Application version updated' })
  async updateApplicationVersion(
    @Param('versionID') versionID: string,
    @Body() updateApplicationVersionDto: UpdateApplicationVersionDto,
  ){
    return this.systemServiceService.updateApplicationVersion(versionID, updateApplicationVersionDto);
  }

  @Delete('application-versions/:versionID')
  @ApiOperation({ summary: 'Delete an application version' })
  @ApiParam({ name: 'versionID', description: 'Application version ID' })
  @ApiResponse({ status: 200, description: 'Application version deleted' })
  async deleteApplicationVersion(
    @Param('versionID') versionID: string,
  ){
    return this.systemServiceService.deleteApplicationVersion(versionID);
  }
}
