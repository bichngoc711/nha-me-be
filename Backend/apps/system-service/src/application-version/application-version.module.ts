import { Module } from '@nestjs/common';
import { ApplicationVersionService } from './application-version.service.js';
import { ApplicationVersionController } from './application-version.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationVersion } from './entities/application-version.entity.js';
import { ApplicationVersionNote } from './entities/applications-version-note.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApplicationVersion, ApplicationVersionNote]),
  ],
  controllers: [ApplicationVersionController],
  providers: [ApplicationVersionService],
  exports: [TypeOrmModule, ApplicationVersionService],
})
export class ApplicationVersionModule {}
