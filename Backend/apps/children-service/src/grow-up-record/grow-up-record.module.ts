import { forwardRef, Module } from '@nestjs/common';
import { GrowUpRecordService } from './grow-up-record.service.js';
import { GrowUpRecordController } from './grow-up-record.controller.js';
import { GrowUpRecord } from './entities/grow-up-record.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChildModule } from '../child/child.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([GrowUpRecord]),
    forwardRef(() => ChildModule),
  ],
  controllers: [GrowUpRecordController],
  providers: [GrowUpRecordService],
  exports: [TypeOrmModule, GrowUpRecordService],
})
export class GrowUpRecordModule {}
