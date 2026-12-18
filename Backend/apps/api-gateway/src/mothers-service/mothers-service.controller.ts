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
import { MothersServiceService } from './mothers-service.service.js';
import { CreateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/create-emotion-record.dto.js';
import { CreateMotherDiaryDto } from '@app/contracts/mothers-service/mother-diary/dto/create-mother-diary.dto.js';
import { UpdateEmotionRecordDto } from '@app/contracts/mothers-service/mother-diary/dto/update-emotion-record.dto.js';
import { UpdateMotherDiaryDto } from '@app/contracts/mothers-service/mother-diary/dto/update-mother-diary.dto.js';
import { CreateHealthExaminationDto } from '@app/contracts/mothers-service/health-examination/dto/create-health-examination.dto.js';
import { UpdateHealthExaminationDto } from '@app/contracts/mothers-service/health-examination/dto/update-health-examination.dto.js';
import { Can } from '@nestjs/authorization';
import { CanPolicy } from '../auth/policy/can.policy.js';

@Controller('mothers')
export class MothersServiceController {
  constructor(private readonly mothersServiceService: MothersServiceService) {}

  @Get('diary/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: "Get a user's mother diary entries" })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Mother diary entries returned' })
  async getDiary(@Param('userID') userID: string) {
    return await this.mothersServiceService.getDiary(userID);
  }

  @Get('diary/:diaryID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a mother diary entry by ID' })
  @ApiParam({ name: 'diaryID', description: 'Mother diary entry ID' })
  @ApiResponse({ status: 200, description: 'Mother diary entry returned' })
  async getOneDiaryDay(@Param('diaryID') diaryID: string) {
    return await this.mothersServiceService.getOneDiaryDay(diaryID);
  }

  @Post('diary')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a mother diary entry' })
  @ApiBody({ type: CreateMotherDiaryDto })
  @ApiCreatedResponse({ description: 'Mother diary entry created' })
  async createDiaryDays(@Body() createMotherDiaryDto: CreateMotherDiaryDto) {
    console.log(createMotherDiaryDto);
    return await this.mothersServiceService.createDiaryDays(
      createMotherDiaryDto,
    );
  }

  @Put('diary/:diaryID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a mother diary entry' })
  @ApiParam({ name: 'diaryID', description: 'Mother diary entry ID' })
  @ApiBody({ type: UpdateMotherDiaryDto })
  @ApiResponse({ status: 200, description: 'Mother diary entry updated' })
  async updateDiaryDays(
    @Param('diaryID') diaryID: string,
    @Body() updateMotherDiaryDto: UpdateMotherDiaryDto,
  ) {
    return await this.mothersServiceService.updateDiaryDays(
      diaryID,
      updateMotherDiaryDto,
    );
  }

  @Delete('diary/:diaryID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a mother diary entry' })
  @ApiParam({ name: 'diaryID', description: 'Mother diary entry ID' })
  @ApiResponse({ status: 200, description: 'Mother diary entry deleted' })
  async deleteDiaryDays(@Param('diaryID') diaryID: string) {
    return await this.mothersServiceService.deleteDiaryDays(diaryID);
  }

  @Get('diary/emotion-records/:emotionRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get an emotion record by ID' })
  @ApiParam({ name: 'emotionRecordID', description: 'Emotion record ID' })
  @ApiResponse({ status: 200, description: 'Emotion record returned' })
  async getOneEmotionRecord(@Param('emotionRecordID') emotionRecordID: string) {
    return await this.mothersServiceService.getOneEmotionRecord(
      emotionRecordID,
    );
  }

  @Post('diary/emotion-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create an emotion record' })
  @ApiBody({ type: CreateEmotionRecordDto })
  @ApiCreatedResponse({ description: 'Emotion record created' })
  async createEmotionRecords(
    @Body() createEmotionRecordDto: CreateEmotionRecordDto,
  ) {
    return await this.mothersServiceService.createEmotionRecords(
      createEmotionRecordDto,
    );
  }

  @Put('diary/emotion-records/:emotionRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update an emotion record' })
  @ApiParam({ name: 'emotionRecordID', description: 'Emotion record ID' })
  @ApiBody({ type: UpdateEmotionRecordDto })
  @ApiResponse({ status: 200, description: 'Emotion record updated' })
  async updateEmotionRecords(
    @Param('emotionRecordID') emotionRecordID: string,
    @Body() updateEmotionRecordDto: UpdateEmotionRecordDto,
  ) {
    return await this.mothersServiceService.updateEmotionRecords(
      emotionRecordID,
      updateEmotionRecordDto,
    );
  }

  @Delete('diary/emotion-records/:emotionRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete an emotion record' })
  @ApiParam({ name: 'emotionRecordID', description: 'Emotion record ID' })
  @ApiResponse({ status: 200, description: 'Emotion record deleted' })
  async deleteEmotionRecords(
    @Param('emotionRecordID') emotionRecordID: string,
  ) {
    return await this.mothersServiceService.deleteEmotionRecords(
      emotionRecordID,
    );
  }

  @Get('diary/health-examinations/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get health examinations for a user' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Health examinations returned' })
  async getHealthExaminations(@Param('userID') userID: string) {
    return await this.mothersServiceService.getHealthExaminations(userID);
  }

  @Get('diary/health-examinations/:healthExaminationID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a health examination by ID' })
  @ApiParam({
    name: 'healthExaminationID',
    description: 'Health examination ID',
  })
  @ApiResponse({ status: 200, description: 'Health examination returned' })
  async getOneHealthExamination(
    @Param('healthExaminationID') healthExaminationID: string,
  ) {
    return await this.mothersServiceService.getOneHealthExamination(
      healthExaminationID,
    );
  }

  @Post('diary/health-examinations')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a health examination' })
  @ApiBody({ type: CreateHealthExaminationDto })
  @ApiCreatedResponse({ description: 'Health examination created' })
  async createHealthExaminations(
    @Body() createHealthExaminationDto: CreateHealthExaminationDto,
  ) {
    return await this.mothersServiceService.createHealthExaminations(
      createHealthExaminationDto,
    );
  }

  @Put('diary/health-examinations/:healthExaminationID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a health examination' })
  @ApiParam({
    name: 'healthExaminationID',
    description: 'Health examination ID',
  })
  @ApiBody({ type: UpdateHealthExaminationDto })
  @ApiResponse({ status: 200, description: 'Health examination updated' })
  async updateHealthExaminations(
    @Param('healthExaminationID') healthExaminationID: string,
    @Body() updateHealthExaminationDto: UpdateHealthExaminationDto,
  ) {
    return await this.mothersServiceService.updateHealthExaminations(
      healthExaminationID,
      updateHealthExaminationDto,
    );
  }

  @Delete('diary/health-examinations/:healthExaminationID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a health examination' })
  @ApiParam({
    name: 'healthExaminationID',
    description: 'Health examination ID',
  })
  @ApiResponse({ status: 200, description: 'Health examination deleted' })
  async deleteHealthExaminations(
    @Param('healthExaminationID') healthExaminationID: string,
  ) {
    return await this.mothersServiceService.deleteHealthExaminations(
      healthExaminationID,
    );
  }
}
