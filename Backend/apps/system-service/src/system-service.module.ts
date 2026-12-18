import { Module } from '@nestjs/common';
import { SystemServiceController } from './system-service.controller.js';
import { SystemServiceService } from './system-service.service.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigurationModule } from './configuration/configuration.module.js';
import { ApplicationVersionModule } from './application-version/application-version.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: './apps/system-service/system-service.env',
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
    ApplicationVersionModule,
    ConfigurationModule,
  ],
  controllers: [SystemServiceController],
  providers: [SystemServiceService],
})
export class SystemServiceModule {}
