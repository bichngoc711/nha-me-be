import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { UpdateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-task.dto.js';
import { CreateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-day.dto.js';
import { UpdateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-day.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, LessThanOrEqual, Repository } from 'typeorm';
import { Day } from './entities/day.entity.js';
import { ScheduledTask, TaskStatus } from './entities/scheduled-task.entity.js';
import { ChildScheduledTask } from './entities/child-scheduled-task.entity.js';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CreateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-task.dto.js';
import { ClientProxy, ClientProxyFactory } from '@nestjs/microservices';
import { OutboxNotitication } from './entities/outbox-notification.entity.js';
import { NOTIFICATIONS_SERVICE_PATTERNS } from '@app/contracts/notifications-service/notification-service.patterns.js';
import { UserService } from '../user/user.service.js';

@Injectable()
export class ScheduledTaskService {
  constructor(
    @InjectRepository(Day)
    private readonly dayRepository: Repository<Day>,
    @InjectRepository(ScheduledTask)
    private readonly scheduledTaskRepository: Repository<ScheduledTask>,
    @Inject('RabbitMQ')
    private rabbitMQClient: ClientProxy,
    @InjectRepository(OutboxNotitication)
    private readonly outboxNotificationRepository: Repository<OutboxNotitication>,
    private readonly userService: UserService,
    private readonly dataSource: DataSource,
  ) {
    this.rabbitMQClient = ClientProxyFactory.create({
      options: {
        urls: [
          `amqp://${process.env.RABBIT_MQ_HOST}:${process.env.RABBIT_MQ_PORT}`,
        ],
        queue: 'Scheduled task notify',
        queueOptions: {
          durable: true,
        },
      },
    });
  }

  async getScheduledDays(userID: string) {
    return this.dayRepository.findBy({ userID });
  }

  async createScheduledDay(createScheduledDayDto: CreateScheduledDayDto) {
    const day = await this.dayRepository.findBy({
      userID: createScheduledDayDto.userID,
      date: createScheduledDayDto.date,
    });
    if (day != null) {
      throw new ConflictException('Day is already exist');
    } else {
      const day = new Day();
      Object.assign(day, createScheduledDayDto);

      return this.dayRepository.save(day);
    }
  }

  async updateScheduledDays(
    scheduledDayID: string,
    updateScheduledDayDto: UpdateScheduledDayDto,
  ) {
    const day = await this.dayRepository.findBy({
      userID: updateScheduledDayDto.userID,
      date: updateScheduledDayDto.date,
    });
    if (day != null) {
      throw new ConflictException('Day is already exist');
    } else {
      const updateDay = await this.dayRepository.findOneBy({
        ID: scheduledDayID,
      });
      if (!updateDay) {
        throw new NotFoundException(
          `Scheduled day ${scheduledDayID} was not found`,
        );
      }

      Object.assign(updateDay, updateScheduledDayDto, { ID: scheduledDayID });
      return this.dayRepository.save(day);
    }
  }

  async deleteScheduledDay(scheduledDayID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const listScheduledTask = await this.getScheduledTasks(scheduledDayID);
      listScheduledTask.forEach(async (scheduledTask) => {
        await queryRunner.manager.delete(ChildScheduledTask, {
          scheduledTaskID: scheduledTask.ID,
        });
        await queryRunner.manager.delete(ScheduledTask, {
          ID: scheduledTask.ID,
        });
      });

      const result = await queryRunner.manager.delete(Day, {
        ID: scheduledDayID,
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

  async getScheduledTasks(scheduledDayID: string) {
    return this.scheduledTaskRepository.findBy({
      dayID: scheduledDayID,
      childScheduledTasks: true,
    });
  }

  async createScheduledTask(createScheduledTaskDto: CreateScheduledTaskDto) {
    const scheduledTask = new ScheduledTask();
    Object.assign(scheduledTask, createScheduledTaskDto);

    scheduledTask.reminded = false;
    scheduledTask.status = TaskStatus.PENDING;

    return this.scheduledTaskRepository.save(scheduledTask);
  }

  async getOneScheduledTask(scheduledTaskID: string) {
    return this.scheduledTaskRepository.findOneBy({ ID: scheduledTaskID });
  }

  async updateScheduledTasks(
    scheduledTaskID: string,
    updateScheduledTaskDto: UpdateScheduledTaskDto,
  ) {
    const task = await this.scheduledTaskRepository.findOneBy({
      ID: scheduledTaskID,
    });
    if (!task) {
      throw new NotFoundException(
        `Scheduled task ${scheduledTaskID} was not found`,
      );
    }
    Object.assign(task, updateScheduledTaskDto, { ID: scheduledTaskID });
    return this.scheduledTaskRepository.save(task);
  }

  async deleteScheduledTasks(scheduledTaskID: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(ChildScheduledTask, {
        scheduledTaskID: scheduledTaskID,
      });

      const result = await queryRunner.manager.delete(ScheduledTask, {
        ID: scheduledTaskID,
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

  // remind user about scheduled task
  @Cron(CronExpression.EVERY_30_MINUTES)
  async remindUserAboutScheduledTask() {
    // B1: Lấy tất cả task của toàn bộ người dùng, gửi trước 1 giờ
    // B2: gửi tới notification service
    const date = new Date();
    date.setHours(date.getHours() + 1);

    const listScheduledTask = await this.scheduledTaskRepository.find({
      where: {
        datetime: LessThanOrEqual(date),
        reminded: false,
        alarming: true,
        status: TaskStatus.PENDING,
      },
      relations: {
        day: true,
      },
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Cập nhật trạng thái đã gửi
      // Cập nhật vào bảng outbox
      const listOutboxNotification: OutboxNotitication[] = [];
      for (const scheduledTask of listScheduledTask) {
        scheduledTask.reminded = true;

        // Nếu là public thì gửi tới cả gia đình, nếu private thì gửi tới người dùng duy nhất
        if (scheduledTask.isPublic) {
          const listFamilyMember =
            await this.userService.getAllFamilyMemberToSendNotify(
              scheduledTask.day.userID,
            );

          for (const familyMember of listFamilyMember) {
            const outboxNotification = new OutboxNotitication();
            outboxNotification.userID = familyMember.userID;
            outboxNotification.scheduledTaskID = scheduledTask.ID;
            outboxNotification.notificationContent = `Nhắc việc sắp tới - ${scheduledTask.title}`;

            listOutboxNotification.push(outboxNotification);
          }
        } else {
          const outboxNotification = new OutboxNotitication();
          outboxNotification.userID = scheduledTask.day.userID;
          outboxNotification.scheduledTaskID = scheduledTask.ID;
          outboxNotification.notificationContent = `Nhắc việc sắp tới - ${scheduledTask.title}`;

          listOutboxNotification.push(outboxNotification);
        }
      }

      await queryRunner.manager.save(listScheduledTask);
      await queryRunner.manager.save(listOutboxNotification);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.commitTransaction();
      console.log(error);
    } finally {
      await queryRunner.release();
    }
  }

  // Tự động kiểm tra mỗi 10 phút để gửi tới user: userID, injectionID
  // Nội dung thông báo: tên bé, tên mũi tiêm
  @Cron(CronExpression.EVERY_10_MINUTES)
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
          NOTIFICATIONS_SERVICE_PATTERNS.LISTEN_ON_USERS_SERVICE,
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
