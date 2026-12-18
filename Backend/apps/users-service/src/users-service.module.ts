import { Module } from '@nestjs/common';
import { UsersServiceController } from './users-service.controller.js';
import { UsersServiceService } from './users-service.service.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module.js';
import { ScheduledTaskModule } from './scheduled-task/scheduled-task.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import {
  FileTemplateEngine,
  LogMailTransport,
  MailModule,
  SmtpTransport,
} from '@nestjs/mail';
import { join } from 'node:path';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: './apps/users-service/users-service.env',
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
    AuthenticationModule.forRoot({ globalGuard: false }),
    MailModule.forRootAsync({
      useFactory: () => ({
        // Your provider in production. In development, each email (links
        // included) is printed to the log.
        transport: process.env.SMTP_URL
          ? new SmtpTransport({
              host: process.env.SMTP_URL,
              port: Number(process.env.SMTP_PORT),
              auth: {
                user: process.env.SMTP_USER!,
                pass: process.env.SMTP_APP_PASS!,
              },
            })
          : new LogMailTransport(),
        // The emails' HTML: the templates in mail/templates, next to this file
        templates: new FileTemplateEngine({
          dir: join(
            import.meta.dirname,
            'apps/users-service/src/auth/mail-templates',
          ),
        }),
        from: process.env.SMTP_USER,
      }),
    }),
    UserModule,
    ScheduledTaskModule,
    AuthModule,
  ],
  controllers: [UsersServiceController],
  providers: [UsersServiceService],
})
export class UsersServiceModule {}
