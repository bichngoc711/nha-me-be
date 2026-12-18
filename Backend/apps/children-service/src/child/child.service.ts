import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateChildDto } from '../../../../libs/contracts/src/children-service/child/dto/create-child.dto.js';
import { UpdateChildDto } from '../../../../libs/contracts/src/children-service/child/dto/update-child.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Child } from './entities/child.entity.js';
import { DataSource, In, Repository } from 'typeorm';
import { GetChildDto } from '@app/contracts/children-service/child/dto/get-child.dto.js';
import { getDataFromEntity } from '@app/ultilities/functions/getDataFromEntity.js';
import { getDataFromDTO } from '@app/ultilities/functions/getDataFromDTO.js';
import { CloudinaryService } from './cloundinary/cloudinary.service.js';
import { ChildImage } from './entities/child-image.entity.js';
import { VaccinationRecordService } from '../vaccination-record/vaccination-record.service.js';
import { ChildDiaryService } from '../child-diary/child-diary.service.js';
import { GrowUpRecord } from '../grow-up-record/entities/grow-up-record.entity.js';
import { VaccinationRecord } from '../vaccination-record/entities/vaccination-record.entity.js';
import { InjectionRecord } from '../vaccination-record/entities/injection-record.entity.js';
import { InjectionNote } from '../vaccination-record/entities/injection-note.entity.js';
import { SleepingRecord } from '../child-diary/entities/sleeping-record.entity.js';
import { EatingRecord } from '../child-diary/entities/eating-record.entity.js';
import { DiaperingRecord } from '../child-diary/entities/diapering-record.entity.js';
import { DailyMoment } from '../child-diary/entities/daily-moment.entity.js';
import { MomentImage } from '../child-diary/entities/moment-image.entity.js';
import { ClientProxy, ClientProxyFactory } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/user-service.patterns.js';

@Injectable()
export class ChildService {
  constructor(
    @InjectRepository(Child)
    private readonly childRepository: Repository<Child>,
    @InjectRepository(ChildImage)
    private readonly childImageRepository: Repository<ChildImage>,
    private readonly vaccinationRecordService: VaccinationRecordService,
    private readonly childDiaryService: ChildDiaryService,
    private readonly dataSource: DataSource,
    private readonly cloudinaryService: CloudinaryService,
    @Inject('USERS_SERVICE')
    private userServiceClient: ClientProxy,
  ) {
    this.userServiceClient = ClientProxyFactory.create({
      options: {
        host: process.env.MEDICAL_REFERENCED_SERVICE_HOST,
        port: Number.parseInt(process.env.MEDICAL_REFERENCED_PORT!),
      },
    });
  }

  /*  Trả về danh sách các con dựa trên thông tin gia đình
   *   Lấy danh sách thành viên trong các gia đình
   *   Lấy tất cả các hồ sơ bé được gắn với thành viên trong gia đình
   */
  async getChildProfiles(userID: string) {
    const listMember: any[] = await firstValueFrom(
      this.userServiceClient.send(
        USER_SERVICE_PATTERNS.GET_ALL_FAMILY_MEMBER,
        userID,
      ),
    );
    const listMemberID = listMember.map((member) => {
      return member.ID;
    });
    const listChild = await this.childRepository.find({
      where: {
        userID: In(listMemberID),
        childImages: {
          isPresentativeImage: true,
        },
      },
      relations: {
        childImages: true,
      },
    });

    return listChild.map((child) => {
      const getChildDto = new GetChildDto();
      getDataFromEntity(getChildDto, child);
      return getChildDto;
    });
  }

  async getOneChildProfile(childID: string) {
    const child = await this.childRepository.findOne({
      where: {
        userID: childID,
        childImages: {
          isPresentativeImage: true,
        },
      },
      relations: {
        childImages: true,
      },
    });
    if (!child) {
      throw new NotFoundException(`Child profile ${childID} was not found`);
    }

    const getChildDto = new GetChildDto();
    getDataFromEntity(getChildDto, child);

    return getChildDto;
  }

  async createChildProfiles(createChildDto: CreateChildDto) {
    const child = new Child();
    getDataFromDTO(child, createChildDto);
    const savedChild = await this.childRepository.save(child);

    const getChildDto = new GetChildDto();
    getDataFromEntity(getChildDto, savedChild);

    return getChildDto;
  }

  async updateChildProfiles(childID: string, updateChildDto: UpdateChildDto) {
    const child = await this.childRepository.findOneBy({ ID: childID });
    if (!child) {
      throw new NotFoundException(`Child profile ${childID} was not found`);
    }

    const updateData = getDataFromDTO({}, updateChildDto);
    delete updateData.ID;
    Object.assign(child, updateData);

    const savedChild = await this.childRepository.save(child);
    const getChildDto = new GetChildDto();
    getDataFromEntity(getChildDto, savedChild);

    return getChildDto;
  }

  async deleteChildProfiles(childID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Delete child images
      await queryRunner.manager.delete(ChildImage, { childID: childID });

      // Delete grow up records
      await queryRunner.manager.delete(GrowUpRecord, { childID: childID });

      // Delete vaccination records
      const listVaccinationRecord =
        await this.vaccinationRecordService.getVaccinationRecords(childID);
      listVaccinationRecord.forEach(async (vaccinationRecord) => {
        const listInjectionRecord =
          await this.vaccinationRecordService.getInjectionRecordsByVaccinationRecordID(
            vaccinationRecord.ID,
          );

        // Delete InjectionNote
        listInjectionRecord.forEach(async (injectionRecord) => {
          await queryRunner.manager.delete(InjectionNote, {
            injectionRecordID: injectionRecord.ID,
          });
          // Delete InjectionRecord
          await queryRunner.manager.delete(InjectionRecord, {
            ID: injectionRecord.ID,
          });
        });

        // Delete vaccination record
        await queryRunner.manager.delete(VaccinationRecord, {
          ID: vaccinationRecord.ID,
        });
      });

      // Delete child diary
      const listChildDiary =
        await this.childDiaryService.getChildDiarys(childID);
      listChildDiary.forEach(async (childDiary) => {
        // Delete SleepingRecord
        await queryRunner.manager.delete(SleepingRecord, {
          childDiaryID: childDiary.ID,
        });

        // Delete EatingRecord
        await queryRunner.manager.delete(EatingRecord, {
          childDiaryID: childDiary.ID,
        });

        // Delete DiaperingRecord
        await queryRunner.manager.delete(DiaperingRecord, {
          childDiaryID: childDiary.ID,
        });

        // Delete DailyMoment
        const listDailyMoment = await this.childDiaryService.getDailyMoments(
          childDiary.ID,
        );
        listDailyMoment.forEach(async (dailyMoment) => {
          const listMomentImage =
            await this.childDiaryService.getMomentImageOfOneDailyMoment(
              dailyMoment.ID,
            );
          listMomentImage.forEach(async (momentImage) => {
            await this.cloudinaryService.deleteFileInCloudinary(
              momentImage.imagePublicID,
            );
            await queryRunner.manager.delete(MomentImage, {
              ID: momentImage.ID,
            });
          });
          await queryRunner.manager.delete(DailyMoment, { ID: dailyMoment.ID });
        });
      });

      // Delete child profile
      const result = await queryRunner.manager.delete(Child, { ID: childID });

      if (result.affected === 0) {
        throw new NotFoundException(`Child profile ${childID} was not found`);
      }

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

  async updateChildProfilePicture(
    childID: string,
    imageFile: Express.Multer.File,
  ) {
    const uploadedResult =
      await this.cloudinaryService.uploadFileToCloudinary(imageFile);
    const listImage = await this.childImageRepository.findBy({
      childID: childID,
    });

    for (const image of listImage) {
      image.isPresentativeImage = false;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Insert vao bang Image
      const childProfileImage = new ChildImage();
      childProfileImage.URL = uploadedResult.url;
      childProfileImage.childID = childID;
      childProfileImage.isPresentativeImage = true;

      const savedResult = await queryRunner.manager.save(childProfileImage);
      await queryRunner.manager.save(listImage);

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
}
