import { Module } from '@nestjs/common';
import { ApiGatewayController } from './api-gateway.controller.js';
import { ApiGatewayService } from './api-gateway.service.js';
import { UsersServiceModule } from './users-service/users-service.module.js';
import { NotificationsServiceModule } from './notifications-service/notifications-service.module.js';
import { MothersServiceModule } from './mothers-service/mothers-service.module.js';
import { MedicalReferencedServiceModule } from './medical-referenced-service/medical-referenced-service.module.js';
import { ChildrenServiceModule } from './children-service/children-service.module.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { CanPolicy } from './auth/policy/can.policy.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: './apps/api-gateway/api-gateway.env',
      isGlobal: true,
    }),
    ChildrenServiceModule,
    MedicalReferencedServiceModule,
    MothersServiceModule,
    NotificationsServiceModule,
    UsersServiceModule,
    AuthModule,
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        accessToken: {
          key: process.env.JWT_SECRET!,
          issuer: process.env.APP_URL,
          audience: 'mobile-app',
          ttl: '60m',
        },
        refreshToken: false,
      }),
    }),
    AuthorizationModule.forRoot({
      policies: [CanPolicy],
    }),
  ],
  controllers: [ApiGatewayController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule {}
