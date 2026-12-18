import { forwardRef, Module } from '@nestjs/common';
import { ChildService } from './child.service.js';
import { ChildController } from './child.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Child } from './entities/child.entity.js';
import { ChildImage } from './entities/child-image.entity.js';
import { ChildDiaryModule } from '../child-diary/child-diary.module.js';
import { GrowUpRecordModule } from '../grow-up-record/grow-up-record.module.js';
import { VaccinationRecordModule } from '../vaccination-record/vaccination-record.module.js';
import { CloudinaryProvider } from './cloundinary/cloudinary.provider.js';
import { CloudinaryService } from './cloundinary/cloudinary.service.js';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USERS_SERVICE',
        transport: Transport.TCP,
      },
    ]),
    TypeOrmModule.forFeature([Child, ChildImage]),
    forwardRef(() => ChildDiaryModule),
    forwardRef(() => GrowUpRecordModule),
    forwardRef(() => VaccinationRecordModule),
  ],
  controllers: [ChildController],
  providers: [ChildService, CloudinaryProvider, CloudinaryService],
  exports: [TypeOrmModule, ChildService, CloudinaryProvider, CloudinaryService],
})
export class ChildModule {}
