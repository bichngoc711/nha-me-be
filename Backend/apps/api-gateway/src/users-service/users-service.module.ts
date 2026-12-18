import { Module } from '@nestjs/common';
import { UsersServiceService } from './users-service.service.js';
import { UsersServiceController } from './users-service.controller.js';
import { USERS_SERVICE } from './constants.js';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: USERS_SERVICE,
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [UsersServiceController],
  providers: [UsersServiceService],
  exports: [UsersServiceService],
})
export class UsersServiceModule {}
