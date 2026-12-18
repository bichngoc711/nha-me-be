import { Module } from '@nestjs/common';
import { MothersServiceController } from './mothers-service.controller.js';
import { MothersServiceService } from './mothers-service.service.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MotherDiaryModule } from './mother-diary/mother-diary.module.js';
import { HealthExaminationModule } from './health-examination/health-examination.module.js';
import { ScheduleModule } from '@nestjs/schedule';
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: './apps/mothers-service/mothers-service.env',
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: Number.parseInt(process.env.DATABASE_PORT!),
      username: process.env.DATABASE_USERNAME,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      autoLoadEntities: true,
      retryAttempts: Number.parseInt(process.env.DATABASE_RETRY_ATTEMPTS!),
      synchronize: Boolean(process.env.DATABASE_SYNCHRONIZE),
    }),
    ScheduleModule.forRoot(),
    MotherDiaryModule,
    HealthExaminationModule,
  ],
  controllers: [MothersServiceController],
  providers: [MothersServiceService],
})
export class MothersServiceModule {}
