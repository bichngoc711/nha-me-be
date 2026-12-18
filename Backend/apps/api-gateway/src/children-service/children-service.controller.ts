import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UploadedFile,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { ChildrenServiceService } from './children-service.service.js';
import { CreateChildDto } from '@app/contracts/children-service/child/dto/create-child.dto.js';
import { UpdateChildDto } from '@app/contracts/children-service/child/dto/update-child.dto.js';
import { CreateChildDiaryDto } from '@app/contracts/children-service/child-diary/dto/create-child-diary.dto.js';
import { CreateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/create-daily-moment.dto.js';
import { CreateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-diapering-record.dto.js';
import { CreateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-eating-record.dto.js';
import { CreateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/create-sleeping-record.dto.js';
import { UpdateChildDiaryDto } from '@app/contracts/children-service/child-diary/dto/update-child-diary.dto.js';
import { UpdateDailyMomentDto } from '@app/contracts/children-service/child-diary/dto/update-daily-moment.dto.js';
import { UpdateDiaperingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-diapering-record.dto.js';
import { UpdateEatingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-eating-record.dto.js';
import { UpdateSleepingRecordDto } from '@app/contracts/children-service/child-diary/dto/update-sleeping-record.dto.js';
import { CreateGrowUpRecordDto } from '@app/contracts/children-service/grow-up-record/dto/create-grow-up-record.dto.js';
import { UpdateGrowUpRecordDto } from '@app/contracts/children-service/grow-up-record/dto/update-grow-up-record.dto.js';
import { CreateVaccinationRecordDto } from '@app/contracts/children-service/vaccination-record/dto/create-vaccination-record.dto.js';
import { UpdateVaccinationRecordDto } from '@app/contracts/children-service/vaccination-record/dto/update-vaccination-record.dto.js';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { CanPolicy } from '../auth/policy/can.policy.js';
import { Can } from '@nestjs/authorization';

@Controller('children')
export class ChildrenServiceController {
  constructor(
    private readonly childrenServiceService: ChildrenServiceService,
  ) {}

  @Get('of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List child profiles for a user' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Child profiles returned' })
  async getChildProfiles(@Param('userID') userID: string) {
    return this.childrenServiceService.getChildProfiles(userID);
  }

  @Get(':childID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a child profile by ID' })
  @ApiParam({ name: 'childID', description: 'Child profile ID' })
  @ApiResponse({ status: 200, description: 'Child profile returned' })
  async getOneChildProfile(@Param('childID') childID: string) {
    return this.childrenServiceService.getOneChildProfile(childID);
  }

  @Post()
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a child profile' })
  @ApiBody({ type: CreateChildDto })
  @ApiCreatedResponse({ description: 'Child profile created' })
  async createChildProfiles(@Body() createChildDto: CreateChildDto) {
    return this.childrenServiceService.createChildProfiles(createChildDto);
  }

  @Put(':childID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a child profile' })
  @ApiParam({ name: 'childID', description: 'Child profile ID' })
  @ApiBody({ type: UpdateChildDto })
  @ApiResponse({ status: 200, description: 'Child profile updated' })
  async updateChildProfiles(
    @Param('childID') childID: string,
    @Body() updateChildDto: UpdateChildDto,
  ) {
    return this.childrenServiceService.updateChildProfiles(
      childID,
      updateChildDto,
    );
  }

  @Post('profile-images/of-child/:childID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a user profile image' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Profile image updated' })
  @UseInterceptors(FileInterceptor('file'))
  updatChildProfileImage(
    @Param('childID') childID: string,
    @UploadedFile() imageFile: Express.Multer.File,
  ) {
    if (!imageFile) {
      throw new Error('No file upload');
    }
    console.log(imageFile);
    return this.childrenServiceService.updateProfileImage(childID, imageFile);
  }

  @Delete(':childID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a child profile' })
  @ApiParam({ name: 'childID', description: 'Child profile ID' })
  @ApiResponse({ status: 200, description: 'Child profile deleted' })
  async deleteChildProfiles(@Param('childID') childID: string) {
    return this.childrenServiceService.deleteChildProfiles(childID);
  }

  @Get(':childID/grow-up-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List growth records for a child' })
  @ApiParam({ name: 'childID', description: 'Child profile ID' })
  @ApiResponse({ status: 200, description: 'Growth records returned' })
  async getGrowUpRecords(@Param('childID') childID: string) {
    return this.childrenServiceService.getGrowUpRecords(childID);
  }

  @Get('grow-up-records/:growUpRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a growth record by ID' })
  @ApiParam({ name: 'growUpRecordID', description: 'Growth record ID' })
  @ApiResponse({ status: 200, description: 'Growth record returned' })
  async getOneGrowUpRecord(@Param('growUpRecordID') growUpRecordID: string) {
    return this.childrenServiceService.getOneGrowUpRecord(growUpRecordID);
  }

  @Post('grow-up-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a growth record' })
  @ApiBody({ type: CreateGrowUpRecordDto })
  @ApiCreatedResponse({ description: 'Growth record created' })
  async createGrowUpRecords(
    @Body() createGrowUpRecordDto: CreateGrowUpRecordDto,
  ) {
    return this.childrenServiceService.createGrowUpRecords(
      createGrowUpRecordDto,
    );
  }

  @Put('grow-up-records/:growUpRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a growth record' })
  @ApiParam({ name: 'growUpRecordID', description: 'Growth record ID' })
  @ApiBody({ type: UpdateGrowUpRecordDto })
  @ApiResponse({ status: 200, description: 'Growth record updated' })
  async updateGrowUpRecords(
    @Param('growUpRecordID') growUpRecordID: string,
    @Body() updateGrowUpRecordDto: UpdateGrowUpRecordDto,
  ) {
    return this.childrenServiceService.updateGrowUpRecords(
      growUpRecordID,
      updateGrowUpRecordDto,
    );
  }

  @Delete('grow-up-records/:growUpRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a growth record' })
  @ApiResponse({ status: 200, description: 'Growth record deleted' })
  async deleteGrowUpRecords(@Param('growUpRecordID') growUpRecordID: string) {
    return this.childrenServiceService.deleteGrowUpRecords(growUpRecordID);
  }

  @Post(':childID/vaccination-records/apply-recommendations')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Apply recommendation vaccination' })
  @ApiResponse({ status: 200, description: 'Apply successfully' })
  async applyListRecommendedVaccination(
    @Param('childID') childID: string,
    @Body() listRecommendVaccinationID: string[],
  ) {
    return this.childrenServiceService.applyListRecommendedVaccination(
      childID,
      listRecommendVaccinationID,
    );
  }

  @Get(':childID/vaccination-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List vaccination records for a child' })
  @ApiParam({ name: 'childID', description: 'Child profile ID' })
  @ApiResponse({ status: 200, description: 'Vaccination records returned' })
  async getVaccinationRecords(@Param('childID') childID: string) {
    return this.childrenServiceService.getVaccinationRecords(childID);
  }

  @Get('vaccination-records/:vaccinationRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a vaccination record by ID' })
  @ApiParam({
    name: 'vaccinationRecordID',
    description: 'Vaccination record ID',
  })
  @ApiResponse({ status: 200, description: 'Vaccination record returned' })
  async getOneVaccinationRecord(
    @Param('vaccinationRecordID') vaccinationRecordID: string,
  ) {
    return this.childrenServiceService.getOneVaccinationRecord(
      vaccinationRecordID,
    );
  }

  @Post('vaccination-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a vaccination record' })
  @ApiBody({ type: CreateVaccinationRecordDto })
  @ApiCreatedResponse({ description: 'Vaccination record created' })
  async createVaccinationRecords(
    @Body() createVaccinationRecordDto: CreateVaccinationRecordDto,
  ) {
    return this.childrenServiceService.createVaccinationRecords(
      createVaccinationRecordDto,
    );
  }

  @Put('vaccination-records/:vaccinationRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a vaccination record' })
  @ApiParam({
    name: 'vaccinationRecordID',
    description: 'Vaccination record ID',
  })
  @ApiBody({ type: UpdateVaccinationRecordDto })
  @ApiResponse({ status: 200, description: 'Vaccination record updated' })
  async updateVaccinationRecords(
    @Param('vaccinationRecordID') vaccinationRecordID: string,
    @Body() updateVaccinationRecordDto: UpdateVaccinationRecordDto,
  ) {
    return this.childrenServiceService.updateVaccinationRecords(
      vaccinationRecordID,
      updateVaccinationRecordDto,
    );
  }

  @Delete('vaccination-records/:vaccinationRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a vaccination record' })
  @ApiParam({
    name: 'vaccinationRecordID',
    description: 'Vaccination record ID',
  })
  @ApiResponse({ status: 200, description: 'Vaccination record deleted' })
  async deleteVaccinationRecords(
    @Param('vaccinationRecordID') vaccinationRecordID: string,
  ) {
    return this.childrenServiceService.deleteVaccinationRecords(
      vaccinationRecordID,
    );
  }

  @Get(':childID/child-diary')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List diary entries for a child' })
  @ApiParam({ name: 'childID', description: 'Child profile ID' })
  @ApiResponse({ status: 200, description: 'Child diary entries returned' })
  async getChildDiarys(@Param('childID') childID: string) {
    return this.childrenServiceService.getChildDiarys(childID);
  }

  @Get('child-diary/:childDiaryID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a child diary entry by ID' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiResponse({ status: 200, description: 'Child diary entry returned' })
  async getOneChildDiary(@Param('childDiaryID') childDiaryID: string) {
    return this.childrenServiceService.getOneChildDiary(childDiaryID);
  }

  @Post('child-diary')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a child diary entry' })
  @ApiBody({ type: CreateChildDiaryDto })
  @ApiCreatedResponse({ description: 'Child diary entry created' })
  async createChildDiaries(@Body() createChildDiaryDto: CreateChildDiaryDto) {
    return this.childrenServiceService.createChildDiaries(createChildDiaryDto);
  }

  @Put('child-diary/:childDiaryID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a child diary entry' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiBody({ type: UpdateChildDiaryDto })
  @ApiResponse({ status: 200, description: 'Child diary entry updated' })
  async updateChildDiarys(
    @Param('childDiaryID') childDiaryID: string,
    @Body() updateChildDiaryDto: UpdateChildDiaryDto,
  ) {
    return this.childrenServiceService.updateChildDiarys(
      childDiaryID,
      updateChildDiaryDto,
    );
  }

  @Delete('child-diary/:childDiaryID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a child diary entry' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiResponse({ status: 200, description: 'Child diary entry deleted' })
  async deleteChildDiarys(@Param('childDiaryID') childDiaryID: string) {
    return this.childrenServiceService.deleteChildDiarys(childDiaryID);
  }

  @Get('child-diary/:childDiaryID/sleeping-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List sleeping records for a diary entry' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiResponse({ status: 200, description: 'Sleeping records returned' })
  async getSleepingRecords(@Param('childDiaryID') childDiaryID: string) {
    return this.childrenServiceService.getSleepingRecords(childDiaryID);
  }

  @Get('child-diary/sleeping-records/:sleepingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a sleeping record by ID' })
  @ApiParam({ name: 'sleepingRecordID', description: 'Sleeping record ID' })
  @ApiResponse({ status: 200, description: 'Sleeping record returned' })
  async getOneSleepingRecords(
    @Param('sleepingRecordID') sleepingRecordID: string,
  ) {
    return this.childrenServiceService.getOneSleepingRecord(sleepingRecordID);
  }

  @Post('child-diary/sleeping-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a sleeping record' })
  @ApiBody({ type: CreateSleepingRecordDto })
  @ApiResponse({ status: 200, description: 'Sleeping record created' })
  async createSleepingRecords(
    @Body() createSleepingRecordDto: CreateSleepingRecordDto,
  ) {
    return this.childrenServiceService.createSleepingRecords(
      createSleepingRecordDto,
    );
  }

  @Put('child-diary/sleeping-records/:sleepingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a sleeping record' })
  @ApiParam({ name: 'sleepingRecordID', description: 'Sleeping record ID' })
  @ApiBody({ type: UpdateSleepingRecordDto })
  @ApiResponse({ status: 200, description: 'Sleeping record updated' })
  async updateSleepingRecords(
    @Param('sleepingRecordID') sleepingRecordID: string,
    @Body() updateSleepingRecordDto: UpdateSleepingRecordDto,
  ) {
    return this.childrenServiceService.updateSleepingRecords(
      sleepingRecordID,
      updateSleepingRecordDto,
    );
  }

  @Delete('child-diary/sleeping-records/:sleepingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a sleeping record' })
  @ApiParam({ name: 'sleepingRecordID', description: 'Sleeping record ID' })
  @ApiResponse({ status: 200, description: 'Sleeping record deleted' })
  async deleteSleepingRecords(
    @Param('sleepingRecordID') sleepingRecordID: string,
  ) {
    return this.childrenServiceService.deleteSleepingRecords(sleepingRecordID);
  }

  @Get('child-diary/:childDiaryID/diapering-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List diapering records for a diary entry' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiResponse({ status: 200, description: 'Diapering records returned' })
  async getDiaperingRecords(@Param('childDiaryID') childDiaryID: string) {
    return this.childrenServiceService.getDiaperingRecords(childDiaryID);
  }

  @Get('child-diary/diapering-records/:diaperingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a diapering record by ID' })
  @ApiResponse({ status: 200, description: 'Diapering record returned' })
  async getOneDiaperingRecord(
    @Param('diaperingRecordID') diaperingRecordID: string,
  ) {
    return this.childrenServiceService.getOneDiaperingRecord(diaperingRecordID);
  }

  @Post('child-diary/diapering-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a diapering record' })
  @ApiBody({ type: CreateDiaperingRecordDto })
  @ApiCreatedResponse({ description: 'Diapering record created' })
  async createDiaperingRecords(
    @Body() createDiaperingRecordDto: CreateDiaperingRecordDto,
  ) {
    return this.childrenServiceService.createDiaperingRecords(
      createDiaperingRecordDto,
    );
  }

  @Put('child-diary/diapering-records/:diaperingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a diapering record' })
  @ApiBody({ type: UpdateDiaperingRecordDto })
  @ApiResponse({ status: 200, description: 'Diapering record updated' })
  async updateDiaperingRecords(
    @Param('diaperingRecordID') diaperingRecordID: string,
    @Body() updateDiaperingRecordDto: UpdateDiaperingRecordDto,
  ) {
    return this.childrenServiceService.updateDiaperingRecords(
      diaperingRecordID,
      updateDiaperingRecordDto,
    );
  }

  @Delete('child-diary/diapering-records/:diaperingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a diapering record' })
  @ApiResponse({ status: 200, description: 'Diapering record deleted' })
  async deleteDiaperingRecords(
    @Param('diaperingRecordID') diaperingRecordID: string,
  ) {
    return this.childrenServiceService.deleteDiaperingRecords(
      diaperingRecordID,
    );
  }

  @Get('child-diary/:childDiaryID/eating-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List eating records for a diary entry' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiResponse({ status: 200, description: 'Eating records returned' })
  async getEatingRecords(@Param('childDiaryID') childDiaryID: string) {
    return this.childrenServiceService.getEatingRecords(childDiaryID);
  }

  @Get('child-diary/eating-records/:eatingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get an eating record by ID' })
  @ApiParam({ name: 'eatingRecordID', description: 'Eating record ID' })
  @ApiResponse({ status: 200, description: 'Eating record returned' })
  async getOneEatingRecord(@Param('eatingRecordID') eatingRecordID: string) {
    return this.childrenServiceService.getOneEatingRecord(eatingRecordID);
  }

  @Post('child-diary/eating-records')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create an eating record' })
  @ApiBody({ type: CreateEatingRecordDto })
  @ApiResponse({ status: 200, description: 'Eating record created' })
  async createEatingRecords(
    @Body() createEatingRecordDto: CreateEatingRecordDto,
  ) {
    return this.childrenServiceService.createEatingRecords(
      createEatingRecordDto,
    );
  }

  @Put('child-diary/eating-records/:eatingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update an eating record' })
  @ApiParam({ name: 'eatingRecordID', description: 'Eating record ID' })
  @ApiBody({ type: UpdateEatingRecordDto })
  @ApiResponse({ status: 200, description: 'Eating record updated' })
  async updateEatingRecords(
    @Param('eatingRecordID') eatingRecordID: string,
    @Body() updateEatingRecordDto: UpdateEatingRecordDto,
  ) {
    return this.childrenServiceService.updateEatingRecords(
      eatingRecordID,
      updateEatingRecordDto,
    );
  }

  @Delete('child-diary/eating-records/:eatingRecordID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete an eating record' })
  @ApiParam({ name: 'eatingRecordID', description: 'Eating record ID' })
  @ApiResponse({ status: 200, description: 'Eating record deleted' })
  async deleteEatingRecords(@Param('eatingRecordID') eatingRecordID: string) {
    return this.childrenServiceService.deleteEatingRecords(eatingRecordID);
  }

  @Get('child-diary/:childDiaryID/daily-moments')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List daily moments for a diary entry' })
  @ApiParam({ name: 'childDiaryID', description: 'Child diary entry ID' })
  @ApiResponse({ status: 200, description: 'Daily moments returned' })
  async getDailyMoments(@Param('childDiaryID') childDiaryID: string) {
    return this.childrenServiceService.getDailyMoments(childDiaryID);
  }

  @Get('child-diary/daily-moments/:dailyMomentID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a daily moment by ID' })
  @ApiParam({ name: 'dailyMomentID', description: 'Daily moment ID' })
  @ApiResponse({ status: 200, description: 'Daily moment returned' })
  async getOneDailyMoment(@Param('dailyMomentID') dailyMomentID: string) {
    return this.childrenServiceService.getOneDailyMoment(dailyMomentID);
  }

  @Post('child-diary/daily-moments')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a daily moment' })
  @ApiBody({ type: CreateDailyMomentDto })
  @ApiResponse({ status: 200, description: 'Daily moment created' })
  @UseInterceptors(FilesInterceptor('files'))
  async createDailyMoments(
    @Body() createDailyMomentDto: CreateDailyMomentDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    return this.childrenServiceService.createDailyMoments(
      createDailyMomentDto,
      files,
    );
  }

  @Put('child-diary/daily-moments/:dailyMomentID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a daily moment' })
  @ApiParam({ name: 'dailyMomentID', description: 'Daily moment ID' })
  @ApiBody({ type: UpdateDailyMomentDto })
  @ApiResponse({ status: 200, description: 'Daily moment updated' })
  async updateDailyMoments(
    @Param('dailyMomentID') dailyMomentID: string,
    @Body() updateDailyMomentDto: UpdateDailyMomentDto,
  ) {
    return this.childrenServiceService.updateDailyMoments(
      dailyMomentID,
      updateDailyMomentDto,
    );
  }

  @Delete('child-diary/daily-moments/:dailyMomentID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a daily moment' })
  @ApiParam({ name: 'dailyMomentID', description: 'Daily moment ID' })
  @ApiResponse({ status: 200, description: 'Daily moment deleted' })
  async deleteDailyMoments(@Param('dailyMomentID') dailyMomentID: string) {
    return this.childrenServiceService.deleteDailyMoments(dailyMomentID);
  }
}
