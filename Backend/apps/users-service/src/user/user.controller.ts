import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user.service.js';
import { UpdateUserDto } from '@app/contracts/users-service/user/dto/update-user.dto.js';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/user-service.patterns.js';
import { UpdateUserSettingDto } from '@app/contracts/users-service/setting/dto/update-user-setting.dto.js';
import { CreateNoteDto } from '@app/contracts/users-service/note/dto/create-note.dto.js';
import { UpdateNoteDto } from '@app/contracts/users-service/note/dto/update-note.dto.js';
import { UpdateFamilyDto } from '@app/contracts/users-service/user/dto/update-family.dto.js';
import { CreateFamilyUserDto } from '@app/contracts/users-service/user/dto/create-family-user.dto.js';
import { DeleteFamilyUserDto } from '@app/contracts/users-service/user/dto/delete-family-user.dto.js';
import { CreateFamilyDto } from '@app/contracts/users-service/user/dto/create-family.dto.js';
import { ChangePasswordDto } from '@app/contracts/users-service/auth/dto/change-password.dto.js';
import { GetOutOfFamilyDto } from '@app/contracts/users-service/user/dto/get-out-of-family.dto.js';
import { ChangeFamilyCreatorDto } from '@app/contracts/users-service/user/dto/change-family-creator.dto.js';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CHECK_USER_ROLE })
  async checkUserRole(@Payload() userID: string) {
    return this.userService.checkUserRole(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_USER_INFOR })
  async getUserInfor(@Payload() userID: string) {
    return this.userService.getUserInfor(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.UPDATE_USER_INFOR })
  async updateUserInfor(
    @Payload()
    { userID, updateUserDto }: { userID: string; updateUserDto: UpdateUserDto },
  ) {
    return this.userService.updateUserInfor(userID, updateUserDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_USER_INFRO_IN_GUEST_VIEW })
  async getUserInforInGuestView(@Payload() userID: string) {
    return this.userService.getUserInforInGuestView(userID);
  }

  // Đổi mật khẩu
  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CHANGE_PASSWORD })
  async changePassword(
    @Payload()
    {
      userID,
      changePasswordDto,
    }: {
      userID: string;
      changePasswordDto: ChangePasswordDto;
    },
  ) {
    return this.userService.changePassword(userID, changePasswordDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.UPDATE_PROFILE_IMAGE })
  updateProfileImage(
    @Payload()
    { userID, imageFile }: { userID: string; imageFile: Express.Multer.File },
  ) {
    return this.userService.updateProfileImage(userID, imageFile);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_USER_SETTING })
  async getUserSetting(@Payload() userID: string) {
    return this.userService.getUserSetting(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.UPDATE_USER_SETTING })
  async updateUserSetting(
    @Payload()
    {
      settingID,
      updateUserSettingDto,
    }: {
      settingID: string;
      updateUserSettingDto: UpdateUserSettingDto;
    },
  ) {
    return this.userService.updateUserSetting(settingID, updateUserSettingDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_USER_NOTES })
  async getUserNotes(@Payload() userID: string) {
    return this.userService.getUserNotes(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CREATE_NEW_USER_NOTES })
  async createNewNotes(@Payload() createNoteDto: CreateNoteDto) {
    return this.userService.createNewNotes(createNoteDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.UPDATE_USER_NOTES })
  async updateNotes(
    @Payload()
    { noteID, updateNoteDto }: { noteID: string; updateNoteDto: UpdateNoteDto },
  ) {
    return this.userService.updateNotes(noteID, updateNoteDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.DELETE_USER_NOTES })
  async deleteNotes(@Payload() noteID: string) {
    return this.userService.deleteNotes(noteID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_ONE_USER_NOTE })
  async getNote(@Payload() noteID: string) {
    return this.userService.getOneNote(noteID);
  }

  @MessagePattern({
    cmd: USER_SERVICE_PATTERNS.GET_MOTHER_NOTES_IN_FAMILY_VIEW,
  })
  async getMotherNotesInFamilyView(@Payload() userID: string) {
    return this.userService.getMotherNotesInFamilyView(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CREATE_FAMILY })
  async createFamily(createFamilyDto: CreateFamilyDto) {
    return this.userService.createFamily(createFamilyDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.UPDATE_FAMILY })
  async updateFamily(updateFamilyDto: UpdateFamilyDto) {
    return this.userService.updateFamily(updateFamilyDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.DELETE_FAMILY })
  async deleteFamily(familyID: string) {
    return this.userService.deleteFamily(familyID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_FAMILIES_OF_USER })
  getFamiliesOfUser(userID: string) {
    return this.userService.getFamiliesOfUser(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_USER_FAMILY })
  async getUserFamily(userID: string) {
    return this.userService.getUserFamily(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_ALL_FAMILY_MEMBER })
  async getAllFamilyMemberToSendNotify(userID: string) {
    return this.userService.getAllFamilyMemberToSendNotify(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.ADD_NEW_MEMBER_TO_FAMILY })
  async addNewMemberToFamily(createFamilyUserDto: CreateFamilyUserDto) {
    return this.userService.addNewMemberToFamily(createFamilyUserDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_OUT_OF_FAMILY })
  async getOutOfFamily(getOutOfFamilyDto: GetOutOfFamilyDto) {
    return this.userService.getOutOfFamily(getOutOfFamilyDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CHANGE_CREATOR_ROLE })
  async changeFamilyCreatorRole(
    changeFamilyCreatorDto: ChangeFamilyCreatorDto,
  ) {
    return this.userService.getOutOfFamily(changeFamilyCreatorDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.REMOVE_MEMBER_OUT_OF_FAMILY })
  async removeMemberOutOfFamily(deleteFamilyUserDto: DeleteFamilyUserDto) {
    return this.userService.getOutOfFamily(deleteFamilyUserDto);
  }
}
