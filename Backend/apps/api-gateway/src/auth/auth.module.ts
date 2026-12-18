import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { USERS_SERVICE } from '../users-service/constants.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtAuth } from './jwt-provider/jwt-auth.provider.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: USERS_SERVICE,
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuth],
  exports: [
    AuthService,
    // JwtAuth
  ],
})
export class AuthModule {}
