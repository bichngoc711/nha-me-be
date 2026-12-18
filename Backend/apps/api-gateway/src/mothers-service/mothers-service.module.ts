import { Module } from '@nestjs/common';
import { MothersServiceService } from './mothers-service.service.js';
import { MothersServiceController } from './mothers-service.controller.js';
import { MOTHERS_SERVICE } from './constants.js';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: MOTHERS_SERVICE,
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [MothersServiceController],
  providers: [MothersServiceService],
})
export class MothersServiceModule {}
