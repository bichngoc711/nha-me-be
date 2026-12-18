import { Module } from '@nestjs/common';
import { SystemServiceService } from './system-service.service.js';
import { SystemServiceController } from './system-service.controller.js';
import { SYSTEM_SERVICE } from './constants.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SYSTEM_SERVICE_VARIABLES } from '@app/contracts/system-service/service.variables.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: SYSTEM_SERVICE,
        transport: Transport.TCP,
        options: {
          host: SYSTEM_SERVICE_VARIABLES.HOST,
          port: SYSTEM_SERVICE_VARIABLES.PORT,
        },
      },
    ]),
  ],
  controllers: [SystemServiceController],
  providers: [SystemServiceService],
  exports: [SystemServiceService],
})
export class SystemServiceModule {}
