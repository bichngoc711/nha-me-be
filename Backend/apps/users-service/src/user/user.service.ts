import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { GetUserDto } from '@app/contracts/users-service/user/dto/get-user.dto.js';
import { ChangePasswordDto } from '@app/contracts/users-service/auth/dto/change-password.dto.js';
import { UpdateUserSettingDto } from '@app/contracts/users-service/setting/dto/update-user-setting.dto.js';
import { CreateNoteDto } from '@app/contracts/users-service/note/dto/create-note.dto.js';
import { UpdateNoteDto } from '@app/contracts/users-service/note/dto/update-note.dto.js';
import { User } from './entities/user.entity.js';
import { UpdateUserDto } from '@app/contracts/users-service/user/dto/update-user.dto.js';
import { getDataFromDTO } from '@app/ultilities/functions/getDataFromDTO.js';
import { Setting } from './entities/setting.entity.js';
import { Note } from './entities/note.entity.js';
import { ProfileImage } from './entities/profile-image.entity.js';
import { FamilyUser } from './entities/family-user.entity.js';
import { CloudinaryService } from './cloundinary/cloudinary.service.js';
import { Family } from './entities/family.entity.js';
import { CreateFamilyDto } from '@app/contracts/users-service/user/dto/create-family.dto.js';
import { UpdateFamilyDto } from '@app/contracts/users-service/user/dto/update-family.dto.js';
import { CreateFamilyUserDto } from '@app/contracts/users-service/user/dto/create-family-user.dto.js';
import { DeleteFamilyUserDto } from '@app/contracts/users-service/user/dto/delete-family-user.dto.js';
import { GetOutOfFamilyDto } from '@app/contracts/users-service/user/dto/get-out-of-family.dto.js';
import { ChangeFamilyCreatorDto } from '@app/contracts/users-service/user/dto/change-family-creator.dto.js';
import { FAMILY_MEMBER_ROLE } from '@app/contracts/users-service/users-service.enum.js';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Setting)
    private readonly settingRepository: Repository<Setting>,
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
    @InjectRepository(ProfileImage)
    private readonly profileImageRepository: Repository<ProfileImage>,
    @InjectRepository(FamilyUser)
    private readonly familyUserRepository: Repository<FamilyUser>,
    @InjectRepository(Family)
    private readonly familyRepository: Repository<Family>,
    private readonly passwordHasher: PasswordHasher,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dataSource: DataSource,
  ) {}

  async checkUserRole(userID: string) {
    return await this.userRepository.findOne({
      where: {
        ID: userID,
      },
      relations: {
        listUserRole: {
          role: true,
        },
      },
    });
  }

  async changePassword(userID: string, changePasswordDto: ChangePasswordDto) {
    const user = await this.userRepository.findOneBy({ ID: userID });
    if (!user) {
      throw new NotFoundException(`User ${userID} was not found`);
    }
    if (
      !(await this.passwordHasher.verify(
        changePasswordDto.currentPassword,
        user.password,
      ))
    ) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.password = await this.passwordHasher.hash(
      changePasswordDto.newPassword,
    );
    await this.userRepository.save(user);
    return this.getUserInfor(userID);
  }

  async getUserInfor(userID: string) {
    const user = await this.userRepository.findOne({
      where: {
        ID: userID,
        profileImages: {
          isPresentativeImage: true,
        },
      },
      relations: {
        profileImages: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${userID} was not found`);
    }

    const getUserDto = new GetUserDto();
    Object.assign(getUserDto, user);

    return getUserDto;
  }

  async updateUserInfor(userID: string, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOneBy({ ID: userID });
    if (!user) {
      throw new NotFoundException(`User ${userID} was not found`);
    }

    const updateData = getDataFromDTO({}, updateUserDto);
    delete updateData.ID;
    Object.assign(user, updateData);

    const savedUser = await this.userRepository.save(user);

    return savedUser;
  }

  async getUserInforInGuestView(userID: string) {
    const user = await this.userRepository.findOne({
      where: {
        ID: userID,
        profileImages: {
          isPresentativeImage: true,
        },
      },
      relations: {
        profileImages: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${userID} was not found`);
    }

    return user;
  }

  async updateProfileImage(userID: string, imageFile: Express.Multer.File) {
    const uploadedResult =
      await this.cloudinaryService.uploadFileToCloudinary(imageFile);
    const listImage = await this.profileImageRepository.findBy({
      userID: userID,
    });

    for (const image of listImage) {
      image.isPresentativeImage = false;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Insert vao bang Image
      const profileImage = new ProfileImage();
      profileImage.URL = uploadedResult.url;
      profileImage.userID = userID;
      profileImage.isPresentativeImage = true;

      const savedResult = await queryRunner.manager.save(profileImage);

      await queryRunner.manager.save(profileImage);
      await queryRunner.commitTransaction();

      return savedResult;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async getUserSetting(userID: string) {
    const setting = await this.settingRepository.findOneBy({ userID: userID });
    if (!setting) {
      throw new NotFoundException(`Settings for user ${userID} were not found`);
    }
    return setting;
  }

  async updateUserSetting(
    settingID: string,
    updateUserSettingDto: UpdateUserSettingDto,
  ) {
    const setting = await this.settingRepository.findOneBy({ ID: settingID });
    if (!setting) {
      throw new NotFoundException(`User setting ${settingID} was not found`);
    }
    Object.assign(setting, updateUserSettingDto, { ID: settingID });
    return this.settingRepository.save(setting);
  }

  async getUserNotes(userID: string) {
    console.log(new Date() + ' - get user note');
    return this.noteRepository.find({
      where: { userID },
    });
  }

  async createNewNotes(createNoteDto: CreateNoteDto) {
    const note = new Note();
    Object.assign(note, createNoteDto);
    return await this.noteRepository.save(note);
  }

  async updateNotes(noteID: string, updateNoteDto: UpdateNoteDto) {
    const note = await this.noteRepository.findOneBy({ ID: noteID });
    if (note == null) {
      throw new ConflictException('Note doesnt exists');
    } else {
      Object.assign(note, updateNoteDto);
      note.ID = noteID;

      return await this.noteRepository.save(note);
    }
  }

  async deleteNotes(noteID: string) {
    const result = await this.noteRepository.delete({ ID: noteID });
    if (result.affected === 0) {
      throw new NotFoundException(`Note ${noteID} was not found`);
    }
    return result;
  }

  async getOneNote(noteID: string) {
    const note = await this.noteRepository.findOne({
      where: { ID: noteID },
    });
    if (!note) {
      throw new NotFoundException(`Note ${noteID} was not found`);
    }
    return note;
  }

  async getMotherNotesInFamilyView(userID: string) {
    const memberships = await this.familyUserRepository.findBy({ userID });
    if (memberships.length === 0) {
      return [];
    }

    const familyMemberships = await this.familyUserRepository.findBy({
      familyID: In(memberships.map(({ familyID }) => familyID)),
    });
    const familyUserIDs = [
      ...new Set(familyMemberships.map(({ userID: id }) => id)),
    ];
    return this.noteRepository.find({
      where: { userID: In(familyUserIDs) },
      order: { datetime: 'DESC' },
    });
  }

  async createFamily(createFamilyDto: CreateFamilyDto) {
    const family = new Family();
    Object.assign(family, createFamilyDto);
    console.log(createFamilyDto);
    console.log(family);

    return this.familyRepository.save(family);
  }

  async updateFamily(updateFamilyDto: UpdateFamilyDto) {
    const family = new Family();
    Object.assign(family, updateFamilyDto);

    return this.familyRepository.save(family);
  }

  async deleteFamily(familyID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.delete(FamilyUser, { familyID: familyID });
      const result = await queryRunner.manager.delete(Family, { ID: familyID });

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async getFamiliesOfUser(userID: string) {
    const listFamilyUser = await this.familyUserRepository.findBy({
      userID: userID,
    });
    const listFamilyIDOfUser = listFamilyUser.map((familyUser) => {
      return familyUser.familyID;
    });

    return this.familyRepository.find({
      where: {
        ID: In(listFamilyIDOfUser),
      },
    });
  }

  async getUserFamily(userID: string) {
    const listFamilyUser = await this.familyUserRepository.findBy({
      userID: userID,
    });
    const listUserID = listFamilyUser.map((familyUser) => {
      return familyUser.userID;
    });
    return await this.userRepository.find({
      where: {
        ID: In(listUserID),
      },
    });
  }

  async getAllFamilyMemberToSendNotify(userID: string) {
    // Lấy tất cả các familyID mà userID là người tạo
    const listFamily = await this.familyUserRepository.find({
      where: {
        familyMemberRole: FAMILY_MEMBER_ROLE.CREATOR,
        userID: userID,
      },
    });

    const listFamilyID = listFamily.map((family) => family.familyID);

    return await this.familyUserRepository.find({
      where: {
        familyID: In(listFamilyID),
      },
      relations: {
        user: true,
      },
    });
  }

  async addNewMemberToFamily(createFamilyUserDto: CreateFamilyUserDto) {
    const familyUser = new FamilyUser();
    console.log(createFamilyUserDto);

    Object.assign(familyUser, createFamilyUserDto);
    familyUser.familyMemberRole = FAMILY_MEMBER_ROLE.MEMBER;
    console.log(familyUser);

    console.log('Add family member done');

    return this.familyUserRepository.save(familyUser);
  }

  // Không cho phép role creator rời gia đình
  async getOutOfFamily(getOutOfFamilyDto: GetOutOfFamilyDto) {
    const familyUser = await this.familyUserRepository.findOneBy({
      userID: getOutOfFamilyDto.userID,
      familyID: getOutOfFamilyDto.familyID,
    });
    if (familyUser?.familyMemberRole == FAMILY_MEMBER_ROLE.CREATOR) {
      throw new ConflictException(
        'You are host of this family, please change host role to another member',
      );
    } else {
      return this.familyUserRepository.delete({
        familyID: getOutOfFamilyDto.familyID,
        userID: getOutOfFamilyDto.userID,
      });
    }
  }

  // Kiểm tra xem 2 người có cùng trong một gia đình không
  // Kiểm tra người chuyển có phải role creator không
  // Tạo transaction để lưu
  async changeFamilyCreator(changeFamilyCreatorDto: ChangeFamilyCreatorDto) {
    if (changeFamilyCreatorDto.userID == changeFamilyCreatorDto.memberID) {
      throw new ConflictException('userID == memberID');
    }

    const familyCreator = await this.familyUserRepository.findOneBy({
      familyID: changeFamilyCreatorDto.familyID,
      userID: changeFamilyCreatorDto.userID,
    });

    if (!familyCreator) {
      throw new ConflictException('You arent host of family');
    }

    const familyMember = await this.familyUserRepository.findOneBy({
      familyID: changeFamilyCreatorDto.familyID,
      userID: changeFamilyCreatorDto.memberID,
    });

    if (!familyMember) {
      throw new NotFoundException('Not found family member');
    }

    // Swap role
    familyCreator.familyMemberRole = FAMILY_MEMBER_ROLE.MEMBER;
    familyMember.familyMemberRole = FAMILY_MEMBER_ROLE.CREATOR;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.save(familyCreator);
      await queryRunner.manager.save(familyMember);

      await queryRunner.commitTransaction();

      return 'OK';
    } catch (error) {
      console.log(error);

      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  // Chỉ người tạo gia đình được xóa thành viên, người bị xóa khác người xóa.
  async removeMemberOutOfFamily(deleteFamilyUserDto: DeleteFamilyUserDto) {
    const familyCreator = await this.familyUserRepository.findOneBy({
      userID: deleteFamilyUserDto.familyCreatorID,
      familyID: deleteFamilyUserDto.familyID,
    });
    if (familyCreator?.familyMemberRole != FAMILY_MEMBER_ROLE.CREATOR) {
      throw new ConflictException('You dont have permission');
    } else if (familyCreator.familyID != deleteFamilyUserDto.familyID) {
      throw new ConflictException('You cant remove member not in your family');
    } else {
      return this.familyUserRepository.delete({
        familyID: deleteFamilyUserDto.familyID,
        userID: deleteFamilyUserDto.userID,
      });
    }
  }
}
