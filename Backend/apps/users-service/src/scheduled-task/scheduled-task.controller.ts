import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ScheduledTaskService } from './scheduled-task.service.js';
import { CreateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-task.dto.js';
import { UpdateScheduledTaskDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-task.dto.js';
import { CreateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/create-scheduled-day.dto.js';
import { UpdateScheduledDayDto } from '@app/contracts/users-service/scheduled-task/dto/update-scheduled-day.dto.js';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/service.patterns.js';

@Controller()
export class ScheduledTaskController {
  constructor(private readonly scheduledTaskService: ScheduledTaskService) {}

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_SCHEDULED_DAYS })
  async getScheduledDays(@Payload() userID: string) {
    return this.scheduledTaskService.getScheduledDays(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CREATE_SCHEDULED_DAYS })
  async createScheduledDay(
    @Payload() createScheduledDayDto: CreateScheduledDayDto,
  ) {
    return this.scheduledTaskService.createScheduledDay(createScheduledDayDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.MODIFY_SCHEDULED_DAYS })
  async updateScheduledDays(
    @Payload()
    {
      scheduledDayID,
      updateScheduledDayDto,
    }: {
      scheduledDayID: string;
      updateScheduledDayDto: UpdateScheduledDayDto;
    },
  ) {
    return this.scheduledTaskService.updateScheduledDays(
      scheduledDayID,
      updateScheduledDayDto,
    );
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.DELETE_SCHEDULED_DAYS })
  async deleteScheduledDay(@Payload() scheduledDayID: string) {
    return this.scheduledTaskService.deleteScheduledDay(scheduledDayID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_SCHEDULED_TASKS })
  async getScheduledTasks(@Payload() scheduledDayID: string) {
    return this.scheduledTaskService.getScheduledTasks(scheduledDayID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_ONE_SCHEDULED_TASK })
  async getOneScheduledTask(@Payload() scheduledTaskID: string) {
    return this.scheduledTaskService.getOneScheduledTask(scheduledTaskID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CREATE_SCHEDULED_TASKS })
  async createScheduledTask(
    @Payload() createScheduledTaskDto: CreateScheduledTaskDto,
  ) {
    return this.scheduledTaskService.createScheduledTask(
      createScheduledTaskDto,
    );
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.MODIFY_SCHEDULED_TASKS })
  async updateScheduledTasks(
    @Payload()
    {
      scheduledTaskID,
      updateScheduledTaskDto,
    }: {
      scheduledTaskID: string;
      updateScheduledTaskDto: UpdateScheduledTaskDto;
    },
  ) {
    return this.scheduledTaskService.updateScheduledTasks(
      scheduledTaskID,
      updateScheduledTaskDto,
    );
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.DELETE_SCHEDULED_TASKS })
  async deleteScheduledTasks(@Payload() scheduledTaskID: string) {
    return this.scheduledTaskService.deleteScheduledTasks(scheduledTaskID);
  }
}
