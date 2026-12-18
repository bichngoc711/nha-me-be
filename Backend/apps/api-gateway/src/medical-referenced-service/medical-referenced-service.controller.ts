import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  ParseEnumPipe,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';
import { Gender } from '@app/contracts/medical-referenced-service/service.enums.js';
import { CreateVietNamMohRecommendedInjectionDto } from '@app/contracts/medical-referenced-service/vietnamMOH-recommended-injection/dto/create-viet-nam-moh-recommended-injection.dto.js';
import { UpdateVietNamMohRecommendedInjectionDto } from '@app/contracts/medical-referenced-service/vietnamMOH-recommended-injection/dto/update-viet-nam-moh-recommended-injection.dto.js';
import { CreateWhoGrowthReferenceDto } from '@app/contracts/medical-referenced-service/who-growth-reference/dto/create-who-growth-reference.dto.js';
import { UpdateWhoGrowthReferenceDto } from '@app/contracts/medical-referenced-service/who-growth-reference/dto/update-who-growth-reference.dto.js';
import { Can } from '@nestjs/authorization';
import { CanPolicy } from '../auth/policy/can.policy.js';
import { AskChatbotDto } from './dto/ask-chatbot.dto.js';

@Controller('medical-referenced')
export class MedicalReferencedServiceController {
  constructor(
    private readonly medicalReferencedServiceService: MedicalReferencedServiceService,
  ) {}

  @Get('vietnamMOH/injection-recommendations')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List Vietnam MOH injection recommendations' })
  @ApiResponse({
    status: 200,
    description: 'Injection recommendations returned',
  })
  async getVietNamMOHInjectionRecommendations() {
    return this.medicalReferencedServiceService.getVietNamMOHInjectionRecommendations();
  }

  @Post('vietnamMOH/injection-recommendations')
  @Can(CanPolicy, 'isAdmin')
  @ApiOperation({ summary: 'Create a Vietnam MOH injection recommendation' })
  @ApiBody({ type: CreateVietNamMohRecommendedInjectionDto })
  @ApiCreatedResponse({ description: 'Injection recommendation created' })
  async createVietNamMOHInjectionRecommendations(
    @Body()
    createVietNamMohRecommendedInjectionDto: CreateVietNamMohRecommendedInjectionDto,
  ) {
    return this.medicalReferencedServiceService.createVietNamMOHInjectionRecommendations(
      createVietNamMohRecommendedInjectionDto,
    );
  }

  @Put('vietnamMOH/injection-recommendations/:injectionRecommendationID')
  @Can(CanPolicy, 'isAdmin')
  @ApiOperation({ summary: 'Update a Vietnam MOH injection recommendation' })
  @ApiParam({
    name: 'injectionRecommendationID',
    description: 'Injection recommendation ID',
  })
  @ApiBody({ type: UpdateVietNamMohRecommendedInjectionDto })
  @ApiResponse({ status: 200, description: 'Injection recommendation updated' })
  async updateVietNamMOHInjectionRecommendations(
    @Param('injectionRecommendationID') injectionRecommendationID: string,
    @Body()
    updateVietNamMohRecommendedInjectionDto: UpdateVietNamMohRecommendedInjectionDto,
  ) {
    return this.medicalReferencedServiceService.updateVietNamMOHInjectionRecommendations(
      injectionRecommendationID,
      updateVietNamMohRecommendedInjectionDto,
    );
  }

  @Delete('vietnamMOH/injection-recommendations/:injectionRecommendationID')
  @Can(CanPolicy, 'isAdmin')
  @ApiOperation({ summary: 'Delete a Vietnam MOH injection recommendation' })
  @ApiParam({
    name: 'injectionRecommendationID',
    description: 'Injection recommendation ID',
  })
  @ApiResponse({ status: 200, description: 'Injection recommendation deleted' })
  async deleteVietNamMOHInjectionRecommendations(
    @Param('injectionRecommendationID') injectionRecommendationID: string,
  ) {
    return this.medicalReferencedServiceService.deleteVietNamMOHInjectionRecommendations(
      injectionRecommendationID,
    );
  }

  @Get('WHO/growth-references')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List WHO growth references by gender' })
  @ApiQuery({ name: 'gender', enum: Gender, required: true })
  @ApiResponse({ status: 200, description: 'WHO growth references returned' })
  async getWHOGrowthReferences(
    @Query('gender', new ParseEnumPipe(Gender)) gender: Gender,
  ) {
    return this.medicalReferencedServiceService.getWHOGrowthReferences(gender);
  }

  @Post('WHO/growth-references')
  @Can(CanPolicy, 'isAdmin')
  @ApiOperation({ summary: 'Create a WHO growth reference' })
  @ApiBody({ type: CreateWhoGrowthReferenceDto })
  @ApiCreatedResponse({ description: 'WHO growth reference created' })
  async createWHOGrowthReferences(
    @Body() createWhoGrowthReferenceDto: CreateWhoGrowthReferenceDto,
  ) {
    return this.medicalReferencedServiceService.createWHOGrowthReferences(
      createWhoGrowthReferenceDto,
    );
  }

  @Put('WHO/growth-references/:growthReferenceID')
  @Can(CanPolicy, 'isAdmin')
  @ApiOperation({ summary: 'Update a WHO growth reference' })
  @ApiParam({
    name: 'growthReferenceID',
    description: 'WHO growth reference ID',
  })
  @ApiBody({ type: UpdateWhoGrowthReferenceDto })
  @ApiResponse({ status: 200, description: 'WHO growth reference updated' })
  async updateWHOGrowthReferences(
    @Param('growthReferenceID') growthReferenceID: string,
    @Body() updateWhoGrowthReferenceDto: UpdateWhoGrowthReferenceDto,
  ) {
    return this.medicalReferencedServiceService.updateWHOGrowthReferences(
      growthReferenceID,
      updateWhoGrowthReferenceDto,
    );
  }

  @Delete('WHO/growth-references/:growthReferenceID')
  @Can(CanPolicy, 'isAdmin')
  @ApiOperation({ summary: 'Delete a WHO growth reference' })
  @ApiParam({
    name: 'growthReferenceID',
    description: 'WHO growth reference ID',
  })
  @ApiResponse({ status: 200, description: 'WHO growth reference deleted' })
  async deleteWHOGrowthReferences(
    @Param('growthReferenceID') growthReferenceID: string,
  ) {
    return this.medicalReferencedServiceService.deleteWHOGrowthReferences(
      growthReferenceID,
    );
  }

  @Post('chatbot/ask')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Ask the mother and baby care chatbot' })
  @ApiBody({ type: AskChatbotDto })
  @ApiResponse({ status: 201, description: 'Chatbot answer returned' })
  async askChatbot(@Body() askChatbotDto: AskChatbotDto) {
    return this.medicalReferencedServiceService.askChatbot(askChatbotDto);
  }
}
