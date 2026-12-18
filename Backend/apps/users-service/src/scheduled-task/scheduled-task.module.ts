import { forwardRef, Module } from '@nestjs/common';
import { ScheduledTaskService } from './scheduled-task.service.js';
import { ScheduledTaskController } from './scheduled-task.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduledTask } from './entities/scheduled-task.entity.js';
import { ChildScheduledTask } from './entities/child-scheduled-task.entity.js';
import { Day } from './entities/day.entity.js';
import { UserModule } from '../user/user.module.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { OutboxNotitication } from './entities/outbox-notification.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Day,
      ScheduledTask,
      ChildScheduledTask,
      OutboxNotitication,
    ]),
    forwardRef(() => UserModule),
    ClientsModule.register([
      {
        name: 'RabbitMQ',
        transport: Transport.RMQ,
      },
    ]),
  ],
  controllers: [ScheduledTaskController],
  providers: [ScheduledTaskService],
  exports: [TypeOrmModule, ScheduledTaskService],
})
export class ScheduledTaskModule {}
