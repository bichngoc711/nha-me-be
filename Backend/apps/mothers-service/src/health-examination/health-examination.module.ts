import { Module } from '@nestjs/common';
import { HealthExaminationService } from './health-examination.service.js';
import { HealthExaminationController } from './health-examination.controller.js';
import { HealthExamination } from './entities/health-examination.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { OutboxNotitication } from './entities/outbox-notification.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([HealthExamination, OutboxNotitication]),
    ClientsModule.register([
      {
        name: 'RabbitMQ',
        transport: Transport.RMQ,
      },
      {
        name: 'USERS_SERVICE',
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [HealthExaminationController],
  providers: [HealthExaminationService],
  exports: [TypeOrmModule, HealthExaminationService],
})
export class HealthExaminationModule {}
