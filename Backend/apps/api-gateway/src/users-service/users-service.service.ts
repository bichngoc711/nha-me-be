import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/service.patterns.js';
import { Inject, Injectable } from '@nestjs/common';
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { USERS_SERVICE } from './constants.js';
import { UpdateUserDto } from '@app/contracts/users-service/user/dto/update-user.dto.js';
import { firstValueFrom } from 'rxjs';
import { ChangePasswordDto } from '@app/contracts/users-service/auth/dto/change-password.dto.js';
import { UpdateUserSettingDto } from '@app/contracts/users-service/setting/dto/update-user-setting.dto.js';
import { CreateNoteDto } from '@app/contracts/users-service/note/dto/create-note.dto.js';
import { UpdateNoteDto } from '@app/contracts/users-service/note/dto/update-note.dto.js';
import { CreateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-day.dto.js';
import { UpdateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-day.dto.js';
import { UpdateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-task.dto.js';
import { CreateFamilyDto } from '@app/contracts/users-service/user/dto/create-family.dto.js';
import { UpdateFamilyDto } from '@app/contracts/users-service/user/dto/update-family.dto.js';
import { CreateFamilyUserDto } from '@app/contracts/users-service/user/dto/create-family-user.dto.js';
import { DeleteFamilyUserDto } from '@app/contracts/users-service/user/dto/delete-family-user.dto.js';
import { ChangeFamilyCreatorDto } from '@app/contracts/users-service/user/dto/change-family-creator.dto.js';
import { GetOutOfFamilyDto } from '@app/contracts/users-service/user/dto/get-out-of-family.dto.js';
import { CreateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-task.dto.js';
import { ChangePasswordWithOTPDto } from '@app/contracts/users-service/auth/dto/change-password-with-OTP.dto.js';

@Injectable()
export class UsersServiceService {
  constructor(
    @Inject(USERS_SERVICE)
    private userClient: ClientProxy,
  ) {
    this.userClient = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: process.env.USER_SERVICE_HOST,
        port: Number.parseInt(process.env.USER_SERVICE_PORT!),
      },
    });
  }

  async findUserByEmail(email: string): Promise<any> {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.FIND_ONE_BY_EMAIL },
        email,
      ),
    );
  }

  async deleteAccount(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.DELETE_ACCOUNT },
        userID,
      ),
    );
  }

  async changePassword(userID: string, changePasswordDto: ChangePasswordDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CHANGE_PASSWORD },
        { userID, changePasswordDto },
      ),
    );
  }

  async getChangePasswordOTP(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_CHANGE_PASSWORD_OTP },
        userID,
      ),
    );
  }

  async changePasswordWithOTP(
    userID: string,
    changePasswordWithOTPDto: ChangePasswordWithOTPDto,
  ) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CHANGE_PASSWORD_WITH_OTP },
        { userID, changePasswordWithOTPDto },
      ),
    );
  }

  async getUserInfor(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_USER_INFOR },
        userID,
      ),
    );
  }

  async updateUserInfor(userID: string, updateUserDto: UpdateUserDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.UPDATE_USER_INFOR },
        { userID, updateUserDto },
      ),
    );
  }

  async getUserInforInGuestView(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_USER_INFRO_IN_GUEST_VIEW },
        userID,
      ),
    );
  }

  async updateProfileImage(userID: string, imageFile: Express.Multer.File) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.UPDATE_PROFILE_IMAGE },
        { userID, imageFile },
      ),
    );
  }

  async getUserSetting(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_USER_SETTING },
        userID,
      ),
    );
  }

  async updateUserSetting(
    settingID: string,
    updateUserSettingDto: UpdateUserSettingDto,
  ) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.UPDATE_USER_SETTING },
        { settingID, updateUserSettingDto },
      ),
    );
  }

  async getUserNotes(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_USER_NOTES },
        userID,
      ),
    );
  }

  async createNewNotes(createNoteDto: CreateNoteDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CREATE_NEW_USER_NOTES },
        createNoteDto,
      ),
    );
  }

  async updateNotes(noteID: string, updateNoteDto: UpdateNoteDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.UPDATE_USER_NOTES },
        { noteID, updateNoteDto },
      ),
    );
  }

  async deleteNotes(noteID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.DELETE_USER_NOTES },
        noteID,
      ),
    );
  }

  async getOneNote(noteID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_ONE_USER_NOTE },
        noteID,
      ),
    );
  }

  async getMotherNotesInFamilyView(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_MOTHER_NOTES_IN_FAMILY_VIEW },
        userID,
      ),
    );
  }

  async getScheduledDays(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_SCHEDULED_DAYS },
        userID,
      ),
    );
  }

  async createScheduledDay(createScheduledDayDto: CreateScheduledDayDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CREATE_SCHEDULED_DAYS },
        createScheduledDayDto,
      ),
    );
  }

  async updateScheduledDays(
    scheduledDayID: string,
    updateScheduledDayDto: UpdateScheduledDayDto,
  ) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.MODIFY_SCHEDULED_DAYS },
        { scheduledDayID, updateScheduledDayDto },
      ),
    );
  }

  async deleteScheduledDay(scheduledDayID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.DELETE_SCHEDULED_DAYS },
        scheduledDayID,
      ),
    );
  }

  async getScheduledTasks(scheduledDayID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_SCHEDULED_TASKS },
        scheduledDayID,
      ),
    );
  }

  async getOneScheduledTask(scheduledTaskID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_ONE_SCHEDULED_TASK },
        scheduledTaskID,
      ),
    );
  }

  async createScheduledTask(createScheduledTaskDto: CreateScheduledTaskDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CREATE_SCHEDULED_TASKS },
        createScheduledTaskDto,
      ),
    );
  }

  async updateScheduledTasks(
    scheduledTaskID: string,
    updateScheduledTaskDto: UpdateScheduledTaskDto,
  ) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.MODIFY_SCHEDULED_TASKS },
        { scheduledTaskID, updateScheduledTaskDto },
      ),
    );
  }

  async deleteScheduledTasks(scheduledTaskID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.DELETE_SCHEDULED_TASKS },
        scheduledTaskID,
      ),
    );
  }

  async createFamily(createFamilyDto: CreateFamilyDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CREATE_FAMILY },
        createFamilyDto,
      ),
    );
  }

  async updateFamily(updateFamilyDto: UpdateFamilyDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.UPDATE_FAMILY },
        updateFamilyDto,
      ),
    );
  }

  async deleteFamily(familyID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.DELETE_FAMILY },
        familyID,
      ),
    );
  }

  async getFamiliesOfUser(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_FAMILIES_OF_USER },
        userID,
      ),
    );
  }

  async getUserFamily(userID: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_USER_FAMILY },
        userID,
      ),
    );
  }

  async addNewMemberToFamily(createFamilyUserDto: CreateFamilyUserDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.ADD_NEW_MEMBER_TO_FAMILY },
        createFamilyUserDto,
      ),
    );
  }

  async getOutOfFamily(getOutOfFamilyDto: GetOutOfFamilyDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_OUT_OF_FAMILY },
        getOutOfFamilyDto,
      ),
    );
  }

  async removeMemberOutOfFamily(deleteFamilyUserDto: DeleteFamilyUserDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.REMOVE_MEMBER_OUT_OF_FAMILY },
        deleteFamilyUserDto,
      ),
    );
  }

  async changeFamilyCreatorRole(
    changeFamilyCreatorDto: ChangeFamilyCreatorDto,
  ) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CHANGE_CREATOR_ROLE },
        changeFamilyCreatorDto,
      ),
    );
  }
}
