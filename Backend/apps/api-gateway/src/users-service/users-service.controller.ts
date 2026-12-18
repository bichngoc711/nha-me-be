import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersServiceService } from './users-service.service.js';
import { UpdateUserDto } from '@app/contracts/users-service/user/dto/update-user.dto.js';
import { ChangePasswordDto } from '@app/contracts/users-service/auth/dto/change-password.dto.js';
import { UpdateUserSettingDto } from '@app/contracts/users-service/setting/dto/update-user-setting.dto.js';
import { CreateNoteDto } from '@app/contracts/users-service/note/dto/create-note.dto.js';
import { UpdateNoteDto } from '@app/contracts/users-service/note/dto/update-note.dto.js';
import { UpdateProfileImageDto } from '@app/contracts/users-service/profile-image/dto/update-profile-image.dto.js';
import { CreateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-day.dto.js';
import { UpdateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-day.dto.js';
import { UpdateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-task.dto.js';
import { Public } from '@nestjs/authentication';
import { CreateFamilyUserDto } from '@app/contracts/users-service/user/dto/create-family-user.dto.js';
import { CreateFamilyDto } from '@app/contracts/users-service/user/dto/create-family.dto.js';
import { DeleteFamilyUserDto } from '@app/contracts/users-service/user/dto/delete-family-user.dto.js';
import { UpdateFamilyDto } from '@app/contracts/users-service/user/dto/update-family.dto.js';
import { CreateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-task.dto.js';
import { ChangePasswordWithOTPDto } from '@app/contracts/users-service/auth/dto/change-password-with-OTP.dto.js';
import { GetOutOfFamilyDto } from '@app/contracts/users-service/user/dto/get-out-of-family.dto.js';
import { ChangeFamilyCreatorDto } from '@app/contracts/users-service/user/dto/change-family-creator.dto.js';
import { Can } from '@nestjs/authorization';
import { CanPolicy } from '../auth/policy/can.policy.js';

@Controller('users')
export class UsersServiceController {
  constructor(private readonly usersServiceService: UsersServiceService) {}

  @Get('profiles/by-email/:email')
  @Can.Anyone()
  @Public()
  @ApiOperation({ summary: 'Find user by email' })
  @ApiParam({ name: 'email', description: 'User email' })
  findUserByEmail(@Param('email') email: string) {
    return this.usersServiceService.findUserByEmail(email);
  }

  @Patch('change-password/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Password changed' })
  changePassword(
    @Param('userID') userID: string,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.usersServiceService.changePassword(userID, changePasswordDto);
  }

  @Patch('reset-password/:userID')
  @Public()
  @Can.Anyone()
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Password reset requested' })
  getChangePasswordOTP(@Param('userID') userID: string) {
    return this.usersServiceService.getChangePasswordOTP(userID);
  }

  @Put('reset-password/:userID')
  @Public()
  @Can.Anyone()
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Password reset requested' })
  changePasswordWithOTP(
    @Param('userID') userID: string,
    @Body() changePasswordWithOTPDto: ChangePasswordWithOTPDto,
  ) {
    return this.usersServiceService.changePasswordWithOTP(
      userID,
      changePasswordWithOTPDto,
    );
  }

  @Get('profiles/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a user profile' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User profile returned' })
  getUserInfor(@Param('userID') userID: string) {
    return this.usersServiceService.getUserInfor(userID);
  }

  @Put('profiles/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a user profile' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ status: 200, description: 'User profile updated' })
  updateUserInfor(
    @Param('userID') userID: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersServiceService.updateUserInfor(userID, updateUserDto);
  }

  @Get('profiles/guest-view/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a user profile for guest view' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Guest profile returned' })
  getUserInforInGuestView(@Param('userID') userID: string) {
    return this.usersServiceService.getUserInforInGuestView(userID);
  }

  @Patch('profile-images/of-user/:userID')
  @Public()
  @Can.Anyone()
  @ApiOperation({ summary: 'Update a user profile image' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiBody({ type: UpdateProfileImageDto })
  @ApiResponse({ status: 200, description: 'Profile image updated' })
  @UseInterceptors(FileInterceptor('file'))
  updateProfileImage(
    @Param('userID') userID: string,
    @UploadedFile() imageFile: Express.Multer.File,
  ) {
    if (!imageFile) {
      throw new Error('No file upload');
    }
    console.log(imageFile);
    return this.usersServiceService.updateProfileImage(userID, imageFile);
  }

  @Get('settings/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: "Get a user's settings" })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User settings returned' })
  getUserSetting(@Param('userID') userID: string) {
    return this.usersServiceService.getUserSetting(userID);
  }

  @Put('settings/:settingID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update user settings' })
  @ApiParam({ name: 'settingID', description: 'User setting ID' })
  @ApiBody({ type: UpdateUserSettingDto })
  @ApiResponse({ status: 200, description: 'User settings updated' })
  updateUserSetting(
    @Param('settingID') settingID: string,
    @Body() updateUserSettingDto: UpdateUserSettingDto,
  ) {
    return this.usersServiceService.updateUserSetting(
      settingID,
      updateUserSettingDto,
    );
  }

  @Get('notes/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List notes for a user' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User notes returned' })
  getUserNotes(@Param('userID') userID: string) {
    return this.usersServiceService.getUserNotes(userID);
  }

  @ApiOperation({ summary: 'Create a note' })
  @Post('notes')
  @Can(CanPolicy, 'isUser')
  @ApiBody({ type: CreateNoteDto })
  @ApiCreatedResponse({ description: 'Note created' })
  createNewNotes(@Body() createNoteDto: CreateNoteDto) {
    return this.usersServiceService.createNewNotes(createNoteDto);
  }

  @ApiOperation({ summary: 'Update a note' })
  @Put('notes/:noteID')
  @Can(CanPolicy, 'isUser')
  @ApiParam({ name: 'noteID', description: 'Note ID' })
  @ApiBody({ type: UpdateNoteDto })
  @ApiResponse({ status: 200, description: 'Note updated' })
  updateNotes(
    @Param('noteID') noteID: string,
    @Body() updateNoteDto: UpdateNoteDto,
  ) {
    return this.usersServiceService.updateNotes(noteID, updateNoteDto);
  }

  @Delete('notes/:noteID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a note' })
  @ApiParam({ name: 'noteID', description: 'Note ID' })
  @ApiResponse({ status: 200, description: 'Note deleted' })
  deleteNotes(@Param('noteID') noteID: string) {
    return this.usersServiceService.deleteNotes(noteID);
  }

  @Get('notes/:noteID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get a note by ID' })
  @ApiParam({ name: 'noteID', description: 'Note ID' })
  @ApiResponse({ status: 200, description: 'Note returned' })
  getOneNote(@Param('noteID') noteID: string) {
    return this.usersServiceService.getOneNote(noteID);
  }

  @Get('scheduled-tasks/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List scheduled days for a user' })
  @ApiParam({ name: 'userID', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Scheduled days returned' })
  async getScheduledDays(@Param('userID') userID: string) {
    return this.usersServiceService.getScheduledDays(userID);
  }

  @Post('scheduled-tasks/day')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a scheduled day' })
  @ApiBody({ type: CreateScheduledDayDto })
  @ApiCreatedResponse({ description: 'Scheduled day created' })
  async createScheduledDay(
    @Body() createScheduledDayDto: CreateScheduledDayDto,
  ) {
    return this.usersServiceService.createScheduledDay(createScheduledDayDto);
  }

  @Put('scheduled-tasks/day/:scheduledDayID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a scheduled day' })
  @ApiParam({ name: 'scheduledDayID', description: 'Scheduled day ID' })
  @ApiBody({ type: UpdateScheduledDayDto })
  @ApiResponse({ status: 200, description: 'Scheduled day updated' })
  async updateScheduledDay(
    @Param('scheduledDayID') scheduledDayID: string,
    @Body() updateScheduledDayDto: UpdateScheduledDayDto,
  ) {
    return this.usersServiceService.updateScheduledDays(
      scheduledDayID,
      updateScheduledDayDto,
    );
  }

  @Delete('scheduled-tasks/day/:scheduledDayID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a scheduled day' })
  @ApiParam({ name: 'scheduledDayID', description: 'Scheduled day ID' })
  @ApiResponse({ status: 200, description: 'Scheduled day deleted' })
  async deleteScheduledDay(@Param('scheduledDayID') scheduledDayID: string) {
    return this.usersServiceService.deleteScheduledDay(scheduledDayID);
  }

  @Get('scheduled-tasks/day/:scheduledDayID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'List tasks for a scheduled day' })
  @ApiParam({ name: 'scheduledDayID', description: 'Scheduled day ID' })
  @ApiResponse({ status: 200, description: 'Scheduled tasks returned' })
  async getScheduledTasks(@Param('scheduledDayID') scheduledDayID: string) {
    return this.usersServiceService.getScheduledTasks(scheduledDayID);
  }

  @Post('scheduled-tasks')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Create a scheduled task' })
  @ApiBody({ type: CreateScheduledTaskDto })
  @ApiCreatedResponse({ description: 'Scheduled day created' })
  async createScheduledTask(
    @Body() createScheduledTaskDto: CreateScheduledTaskDto,
  ) {
    return this.usersServiceService.createScheduledTask(createScheduledTaskDto);
  }

  @Get('scheduled-tasks/:scheduledTaskID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get one scheduled task' })
  @ApiParam({ name: 'scheduledDayID', description: 'Scheduled task ID' })
  @ApiResponse({ status: 200, description: 'Scheduled task returned' })
  async getOneScheduledTask(@Param('scheduledTaskID') scheduledTaskID: string) {
    return this.usersServiceService.getOneScheduledTask(scheduledTaskID);
  }

  @Put('scheduled-tasks/:scheduledTaskID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update a scheduled task' })
  @ApiParam({ name: 'scheduledTaskID', description: 'Scheduled task ID' })
  @ApiBody({ type: UpdateScheduledTaskDto })
  @ApiResponse({ status: 200, description: 'Scheduled task updated' })
  async updateScheduledTasks(
    @Param('scheduledTaskID') scheduledTaskID: string,
    @Body() updateScheduledTaskDto: UpdateScheduledTaskDto,
  ) {
    return this.usersServiceService.updateScheduledTasks(
      scheduledTaskID,
      updateScheduledTaskDto,
    );
  }

  @Delete('scheduled-tasks/:scheduledTaskID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a scheduled task' })
  @ApiParam({ name: 'scheduledTaskID', description: 'Scheduled task ID' })
  @ApiResponse({ status: 200, description: 'Scheduled task deleted' })
  async deleteScheduledTasks(
    @Param('scheduledTaskID') scheduledTaskID: string,
  ) {
    return this.usersServiceService.deleteScheduledTasks(scheduledTaskID);
  }

  @Post('family')
  @Can(CanPolicy, 'isUser')
  @ApiBody({ type: CreateFamilyDto })
  @ApiOperation({ summary: 'Create family' })
  async createFamily(@Body() createFamilyDto: CreateFamilyDto) {
    console.log('Controller create family: ' + createFamilyDto);
    return this.usersServiceService.createFamily(createFamilyDto);
  }

  @Put('family/:familyID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Update family information' })
  async updateFamily(
    @Param('familyID') familyID: string,
    @Body() updateFamilyDto: UpdateFamilyDto,
  ) {
    updateFamilyDto.ID = familyID;
    return this.usersServiceService.updateFamily(updateFamilyDto);
  }

  @Delete('family/:familyID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Delete a family' })
  async deleteFamily(@Param() familyID: string) {
    return this.usersServiceService.deleteFamily(familyID);
  }

  @Get('family/of-user/:userID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get all family of one user' })
  getFamiliesOfUser(@Param() userID: string) {
    return this.usersServiceService.getFamiliesOfUser(userID);
  }

  @Get('family/:familyID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get all member in one family' })
  async getUserFamily(@Param() userID: string) {
    return this.usersServiceService.getUserFamily(userID);
  }

  @Post('family/:familyID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Add new member to family' })
  async addNewMemberToFamily(
    @Param('familyID') familyID: string,
    @Body() createFamilyUserDto: CreateFamilyUserDto,
  ) {
    createFamilyUserDto.familyID = familyID;
    return this.usersServiceService.addNewMemberToFamily(createFamilyUserDto);
  }

  @Delete('family/:familyID')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Get out of a family' })
  async getOutOfFamily(
    @Param() familyID: string,
    @Body() getOutOfFamilyDto: GetOutOfFamilyDto,
  ) {
    getOutOfFamilyDto.familyID = familyID;
    return this.usersServiceService.getOutOfFamily(getOutOfFamilyDto);
  }

  @Delete('family/:familyID/member')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Remove one user of a family' })
  async removeMemberOutOfFamily(
    @Param() familyID: string,
    @Body() deleteFamilyUserDto: DeleteFamilyUserDto,
  ) {
    deleteFamilyUserDto.familyID = familyID;
    return this.usersServiceService.removeMemberOutOfFamily(
      deleteFamilyUserDto,
    );
  }

  @Put('/users/family/change-creator-role')
  @Can(CanPolicy, 'isUser')
  @ApiOperation({ summary: 'Change family creator' })
  async changeFamilyCreatorRole(
    @Body() changeFamilyCreatorDto: ChangeFamilyCreatorDto,
  ) {
    return this.usersServiceService.changeFamilyCreatorRole(
      changeFamilyCreatorDto,
    );
  }
}
