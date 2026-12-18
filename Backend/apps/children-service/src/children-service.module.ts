import { Module } from '@nestjs/common';
import { ChildrenServiceController } from './children-service.controller.js';
import { ChildrenServiceService } from './children-service.service.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChildModule } from './child/child.module.js';
import { VaccinationRecordModule } from './vaccination-record/vaccination-record.module.js';
import { ChildDiaryModule } from './child-diary/child-diary.module.js';
import { GrowUpRecordModule } from './grow-up-record/grow-up-record.module.js';
import { v2 as cloudinary } from 'cloudinary';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: './apps/children-service/children-service.env',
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
    ChildModule,
    VaccinationRecordModule,
    ChildDiaryModule,
    GrowUpRecordModule,
  ],
  controllers: [ChildrenServiceController],
  providers: [
    ChildrenServiceService,
    {
      provide: 'CLOUDINARY',
      useFactory: () => {
        return cloudinary.config({
          cloud_name: process.env.CLOUDINARY_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        });
      },
    },
  ],
})
export class ChildrenServiceModule {}
