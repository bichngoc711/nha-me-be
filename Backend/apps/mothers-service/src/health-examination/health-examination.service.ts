import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, LessThanOrEqual, Repository } from 'typeorm';
import { CreateHealthExaminationDto } from '../../../../libs/contracts/src/mothers-service/health-examination/dto/create-health-examination.dto.js';
import { UpdateHealthExaminationDto } from '../../../../libs/contracts/src/mothers-service/health-examination/dto/update-health-examination.dto.js';
import { HealthExamination } from './entities/health-examination.entity.js';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OutboxNotitication } from './entities/outbox-notification.entity.js';
import { NOTIFICATIONS_SERVICE_PATTERNS } from '@app/contracts/notifications-service/notification-service.patterns.js';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/user-service.patterns.js';
import { ClientProxy, ClientProxyFactory } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class HealthExaminationService {
  constructor(
    @InjectRepository(HealthExamination)
    private readonly healthExaminationRepository: Repository<HealthExamination>,
    @InjectRepository(OutboxNotitication)
    private readonly outboxNotificationRepository: Repository<OutboxNotitication>,
    @Inject('RabbitMQ')
    private rabbitMQClient: ClientProxy,
    @Inject('USERS_SERVICE')
    private userServiceClient: ClientProxy,
    private readonly dataSource: DataSource,
  ) {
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
        queue: 'Health examination notify',
        queueOptions: {
          durable: true,
        },
      },
    });
  }

  async getHealthExaminations(userID: string) {
    return this.healthExaminationRepository.findBy({ userID });
  }

  async getOneHealthExamination(healthExaminationID: string) {
    const examination = await this.healthExaminationRepository.findOneBy({
      ID: healthExaminationID,
    });
    if (!examination) {
      throw new NotFoundException(
        `Health examination ${healthExaminationID} was not found`,
      );
    }
    return examination;
  }

  async createHealthExaminations(
    createHealthExaminationDto: CreateHealthExaminationDto,
  ) {
    const healthExamination = new HealthExamination();
    Object.assign(healthExamination, createHealthExaminationDto);

    return this.healthExaminationRepository.save(healthExamination);
  }

  async updateHealthExaminations(
    healthExaminationID: string,
    updateHealthExaminationDto: UpdateHealthExaminationDto,
  ) {
    const healthExamination = await this.healthExaminationRepository.findOneBy({
      ID: healthExaminationID,
    });
    if (!healthExamination) {
      throw new NotFoundException(
        `Health examination ${healthExaminationID} was not found`,
      );
    }
    Object.assign(healthExamination, updateHealthExaminationDto, {
      ID: healthExaminationID,
    });

    return this.healthExaminationRepository.save(healthExamination);
  }

  async deleteHealthExaminations(healthExaminationID: string) {
    const result = await this.healthExaminationRepository.delete({
      ID: healthExaminationID,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        `Health examination ${healthExaminationID} was not found`,
      );
    }
    return result;
  }

  @Cron(CronExpression.EVERY_HOUR)
  async remindMotherAboutHealthExamination() {
    // B1: Lấy toàn bộ lịch khám chưa nhắc của người dùng
    // B2: Gửi tới notification service
    // Nội dung gói tin bao gồm id của lịch khám
    // Lấy tất cả các bản ghi khám chưa nhắc, trước lịch hẹn khám 2 ngày. Kèm dữ liệu vaccine và child
    const date = new Date();
    date.setDate(date.getDate() + 2);

    const listHealthExamination = await this.healthExaminationRepository.find({
      where: {
        scheduledDate: LessThanOrEqual(date),
        reminded: false,
      },
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Cập nhật trạng thái đã gửi
      // Cập nhật vào bảng outbox
      const listOutboxNotification: OutboxNotitication[] = [];
      for (const healthExamination of listHealthExamination) {
        // Lấy tất cả thành viên trong gia đình
        const userID = healthExamination.userID;
        const listFamilyMember = await firstValueFrom(
          this.userServiceClient.send(
            USER_SERVICE_PATTERNS.GET_ALL_FAMILY_MEMBER,
            { userID },
          ),
        );
        healthExamination.reminded = true;

        let motherName = '';
        for (const familyMember of listFamilyMember) {
          if (familyMember.userID == healthExamination.userID) {
            motherName = familyMember.user.privateName;
            break;
          }
        }

        for (const familyMember of listFamilyMember) {
          const outboxNotification = new OutboxNotitication();
          outboxNotification.userID = familyMember.userID;
          outboxNotification.healthExaminationID = healthExamination.ID;
          outboxNotification.notificationContent = `Lịch khám sắp tới cho mẹ ${motherName} - ${healthExamination.title}`;

          listOutboxNotification.push(outboxNotification);
        }
      }

      await queryRunner.manager.save(listHealthExamination);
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
          NOTIFICATIONS_SERVICE_PATTERNS.LISTEN_ON_MOTHERS_SERVICE,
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
