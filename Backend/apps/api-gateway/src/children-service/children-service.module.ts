import { Module } from '@nestjs/common';
import { ChildrenServiceService } from './children-service.service.js';
import { ChildrenServiceController } from './children-service.controller.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CHILDREN_SERVICE } from './constants.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: CHILDREN_SERVICE,
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [ChildrenServiceController],
  providers: [ChildrenServiceService],
})
export class ChildrenServiceModule {}
