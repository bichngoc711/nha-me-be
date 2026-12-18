import { Module } from '@nestjs/common';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';
import { MedicalReferencedServiceController } from './medical-referenced-service.controller.js';
import { MEDICAL_REFERENCED_SERVICE } from './constants.js';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: MEDICAL_REFERENCED_SERVICE,
        transport: Transport.TCP,
      },
    ]),
  ],
  controllers: [MedicalReferencedServiceController],
  providers: [MedicalReferencedServiceService],
})
export class MedicalReferencedServiceModule {}
