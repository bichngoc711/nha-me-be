import { forwardRef, Module } from '@nestjs/common';
import { VaccinationRecordService } from './vaccination-record.service.js';
import { VaccinationRecordController } from './vaccination-record.controller.js';
import { InjectionRecord } from './entities/injection-record.entity.js';
import { InjectionNote } from './entities/injection-note.entity.js';
import { VaccinationRecord } from './entities/vaccination-record.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChildModule } from '../child/child.module.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { OutboxNotitication } from './entities/outbox-notification.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InjectionRecord,
      InjectionNote,
      VaccinationRecord,
      OutboxNotitication,
    ]),
    ClientsModule.register([
      {
        name: 'MEDICAL_REFERENCED_SERVICE',
        transport: Transport.TCP,
      },
      {
        name: 'USERS_SERVICE',
        transport: Transport.TCP,
      },
      {
        name: 'RabbitMQ',
        transport: Transport.RMQ,
      },
    ]),
    forwardRef(() => ChildModule),
  ],
  controllers: [VaccinationRecordController],
  providers: [VaccinationRecordService],
  exports: [TypeOrmModule, VaccinationRecordService],
})
export class VaccinationRecordModule {}
