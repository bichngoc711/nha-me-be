import { Module } from '@nestjs/common';
import { ConfigurationService } from './configuration.service.js';
import { ConfigurationController } from './configuration.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Configuration } from './entities/configuration.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Configuration])],
  controllers: [ConfigurationController],
  providers: [ConfigurationService],
  exports: [TypeOrmModule, ConfigurationModule],
})
export class ConfigurationModule {}
