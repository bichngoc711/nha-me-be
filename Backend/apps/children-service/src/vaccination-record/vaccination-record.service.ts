import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, LessThanOrEqual, Repository } from 'typeorm';
import { CreateVaccinationRecordDto } from '../../../../libs/contracts/src/children-service/vaccination-record/dto/create-vaccination-record.dto.js';
import { UpdateVaccinationRecordDto } from '../../../../libs/contracts/src/children-service/vaccination-record/dto/update-vaccination-record.dto.js';
import {
  VaccinationRecord,
  VaccinationRecordStatus,
} from './entities/vaccination-record.entity.js';
import { InjectionRecord } from './entities/injection-record.entity.js';
import { InjectionNote } from './entities/injection-note.entity.js';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  ClientProxy,
  ClientProxyFactory,
} from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { MEDICAL_REFERENCED_SERVICE_PATTERNS } from '@app/contracts/medical-referenced-service/medical-service.patterns.js';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/user-service.patterns.js';
import { Child } from '../child/entities/child.entity.js';
import { InjectionRecordStatus } from '@app/contracts/children-service/children-service.enum.js';
import { OutboxNotitication } from './entities/outbox-notification.entity.js';
import { NOTIFICATIONS_SERVICE_PATTERNS } from '@app/contracts/notifications-service/notification-service.patterns.js';

@Injectable()
export class VaccinationRecordService {
  constructor(
    @InjectRepository(VaccinationRecord)
    private readonly vaccinationRecordRepository: Repository<VaccinationRecord>,
    @InjectRepository(InjectionRecord)
    private readonly injectionRecordRepository: Repository<InjectionRecord>,
    @InjectRepository(Child)
    private readonly childRepository: Repository<Child>,
    @InjectRepository(OutboxNotitication)
    private readonly outboxNotificationRepository: Repository<OutboxNotitication>,
    @Inject('MEDICAL_REFERENCED_SERVICE')
    private client: ClientProxy,
    @Inject('USERS_SERVICE')
    private userServiceClient: ClientProxy,
    @Inject('RabbitMQ')
    private rabbitMQClient: ClientProxy,
    private readonly dataSource: DataSource,
  ) {
    this.client = ClientProxyFactory.create({
      options: {
        host: process.env.MEDICAL_REFERENCED_SERVICE_HOST,
        port: Number.parseInt(process.env.MEDICAL_REFERENCED_PORT!),
      },
    });
    this.userServiceClient = ClientProxyFactory.create({
      options: {
        host: process.env.USER_SERVICE_HOST,
        port: Number.parseInt(process.env.USER_SERVICE_PORT!),
      },
    });
    this.rabbitMQClient = ClientProxyFactory.create({
      options: {
        urls: [
          `amqp://${process.env.RABBIT_MQ_HOST}:${process.env.RABBIT_MQ_PORT}`,
        ],
        queue: 'Injection notify',
        queueOptions: {
          durable: true,
        },
      },
    });
  }

  async getVaccinationRecords(childID: string) {
    return this.vaccinationRecordRepository.findBy({ childID });
  }

  async getOneVaccinationRecord(vaccinationRecordID: string) {
    const record = await this.vaccinationRecordRepository.findOneBy({
      ID: vaccinationRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Vaccination record ${vaccinationRecordID} was not found`,
      );
    }
    return record;
  }

  async createVaccinationRecords(
    createVaccinationRecordDto: CreateVaccinationRecordDto,
  ) {
    return this.vaccinationRecordRepository.save(createVaccinationRecordDto);
  }

  async updateVaccinationRecords(
    vaccinationRecordID: string,
    updateVaccinationRecordDto: UpdateVaccinationRecordDto,
  ) {
    const record = await this.vaccinationRecordRepository.findOneBy({
      ID: vaccinationRecordID,
    });
    if (!record) {
      throw new NotFoundException(
        `Vaccination record ${vaccinationRecordID} was not found`,
      );
    }
    Object.assign(record, updateVaccinationRecordDto, {
      ID: vaccinationRecordID,
    });
    return this.vaccinationRecordRepository.save(record);
  }

  async deleteVaccinationRecords(vaccinationRecordID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const listInjectionRecord = await this.injectionRecordRepository.findBy({
        vaccinationRecordID: vaccinationRecordID,
      });
      listInjectionRecord.forEach(async (injectionRecord) => {
        await queryRunner.manager.delete(InjectionNote, {
          injectionRecordID: injectionRecord.ID,
        });
        await queryRunner.manager.delete(InjectionRecord, {
          ID: injectionRecord.ID,
        });
      });
      const result = await queryRunner.manager.delete(VaccinationRecord, {
        ID: vaccinationRecordID,
      });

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

  async deleteInjectionRecord(injectionRecordID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(InjectionNote, {
        injectionRecordID: injectionRecordID,
      });
      const result = await queryRunner.manager.delete(InjectionRecord, {
        ID: injectionRecordID,
      });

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

  async applyInjectionRecommendation(
    childID: string,
    listRecommendVaccinationID: string[],
  ) {
    const child = await this.childRepository.findOneBy({ ID: childID });
    if (child) {
      // Lấy dữ liệu
      const listVaccinationData: any[] = await firstValueFrom(
        this.client.send(
          MEDICAL_REFERENCED_SERVICE_PATTERNS.GET_LIST_VACCINE_RECOMMENDED,
          { listRecommendVaccinationID },
        ),
      );

      // Tạo và lưu thực thể vaccination và thực thể, injection
      // Lưu ý: xử lý trùng lặp khi đã có mũi tiêm - xóa mũi tiêm nếu trùng lặp
      const listOldVaccinationRecord =
        await this.vaccinationRecordRepository.findBy({ childID: childID });
      const listNewVaccination: any[] = [];

      for (const object of listVaccinationData) {
        let check = false;
        for (const oldVaccinationRecord of listOldVaccinationRecord) {
          if (oldVaccinationRecord.vaccinationRecommendedID == object.ID) {
            check = true;
            break;
          }
        }

        if (!check) {
          listNewVaccination.push(object);
        }
      }

      const listVaccinationRecord: VaccinationRecord[] = [];
      for (const object of listNewVaccination) {
        const vaccinationRecord = new VaccinationRecord();
        vaccinationRecord.childID = childID;
        vaccinationRecord.name = object.name;
        vaccinationRecord.purpose = object.purpose;
        vaccinationRecord.status = VaccinationRecordStatus.NOT_STARTED;
        vaccinationRecord.vaccinationRecommendedID = object.ID;

        listVaccinationRecord.push(vaccinationRecord);
      }

      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      // Transaction
      try {
        const listSavedVaccinationRecord = await queryRunner.manager.save(
          listVaccinationRecord,
        );
        const listInjectionRecord: InjectionRecord[] = [];
        for (let idx = 0; idx < listSavedVaccinationRecord.length; idx++) {
          for (const recommendedInjection of listVaccinationData.at(idx)
            .listRecommendedInjection) {
            const injectionRecord = new InjectionRecord();
            injectionRecord.purpose = recommendedInjection.purpose;
            injectionRecord.recommededMonthOldEnd =
              recommendedInjection.recommededMonthOldEnd;
            injectionRecord.recommendedMonthOldBegin =
              recommendedInjection.recommendedMonthOldBegin;
            injectionRecord.reminder = true;
            injectionRecord.sequentialNumber =
              recommendedInjection.sequentialNumber;
            injectionRecord.status = InjectionRecordStatus.NOT_STARTED;
            injectionRecord.vaccinationRecordID =
              listSavedVaccinationRecord.at(idx)!.ID;

            listInjectionRecord.push(injectionRecord);
          }
        }

        await queryRunner.manager.save(listInjectionRecord);
        await queryRunner.commitTransaction();

        return 'OK';
      } catch (error) {
        await queryRunner.rollbackTransaction();

        console.log(error);
        throw new InternalServerErrorException();
      } finally {
        await queryRunner.release();
      }
    } else {
      throw new NotFoundException('Not found child with this childID');
    }
  }

  async getInjectionRecordsByVaccinationRecordID(vaccinationRecordID: string) {
    return await this.injectionRecordRepository.findBy({
      vaccinationRecordID: vaccinationRecordID,
    });
  }

  // Gửi thông báo tới notification service trước ngày tiêm 2 ngày - Send notifcation on injection date
  // Running check every 1 hour
  @Cron(CronExpression.EVERY_HOUR)
  async remindUserAboutInjectionDate() {
    // Lấy tất cả các bản ghi tiêm chủng chưa nhắc, trước lịch hẹn tiêm 2 ngày. Kèm dữ liệu vaccine và child
    const date = new Date();
    date.setDate(date.getDate() + 2);

    const listInjectionRecord = await this.injectionRecordRepository.find({
      where: {
        scheduledDate: LessThanOrEqual(date),
        reminded: false,
      },
      relations: {
        vaccinationRecord: {
          child: true,
        },
      },
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Cập nhật trạng thái đã gửi
      // Cập nhật vào bảng outbox
      const listOutboxNotification: OutboxNotitication[] = [];
      for (const injectionRecord of listInjectionRecord) {
        // Lấy tất cả thành viên trong gia đình
        const userID = injectionRecord.vaccinationRecord.child.userID;
        const listFamilyMember = await firstValueFrom(
          this.userServiceClient.send(
            USER_SERVICE_PATTERNS.GET_ALL_FAMILY_MEMBER,
            { userID },
          ),
        );
        injectionRecord.reminded = true;

        for (const familyMember of listFamilyMember) {
          const outboxNotification = new OutboxNotitication();
          outboxNotification.injectionRecordID = injectionRecord.ID;
          outboxNotification.userID = familyMember.userID;
          outboxNotification.notificationContent = `Lịch tiêm chủng cho bé ${injectionRecord.vaccinationRecord.child.name}, mũi tiêm ${injectionRecord.vaccinationRecord.name}`;

          listOutboxNotification.push(outboxNotification);
        }
      }

      await queryRunner.manager.save(listInjectionRecord);
      await queryRunner.manager.save(listOutboxNotification);
      await queryRunner.commitTransaction();
      this.sendNotification();
    } catch (error) {
      await queryRunner.commitTransaction();
      console.log(error);
    } finally {
      await queryRunner.release();
    }
  }

  // Tự động kiểm tra mỗi 30 phút để gửi tới tất cả mọi người trong gia đình: userID, injectionID, nội dung thông báo: tên bé, tên mũi tiêm
  @Cron(CronExpression.EVERY_30_MINUTES)
  async sendNotification() {
    // Lấy tất cả thực thể trong bảng outbox và gửi lên message queue sau đó xóa thực thể trong bảng
    const listOutboxNotification = await this.outboxNotificationRepository.find(
      {
        where: {
          isSend: false,
        },
      },
    );

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const outboxNotification of listOutboxNotification) {
        this.rabbitMQClient.emit(
          NOTIFICATIONS_SERVICE_PATTERNS.LISTEN_ON_CHILDREN_SERVICE,
          outboxNotification,
        );
        outboxNotification.isSend = true;
      }

      await queryRunner.manager.save(listOutboxNotification);
      await queryRunner.commitTransaction();
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
    } finally {
      await queryRunner.release();
    }
  }
}
