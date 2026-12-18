import { NestFactory } from '@nestjs/core';
import { SystemServiceModule } from './system-service.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { SYSTEM_SERVICE_VARIABLES } from '@app/contracts/system-service/service.variables.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    SystemServiceModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: SYSTEM_SERVICE_VARIABLES.PORT,
      },
    },
  );

  await app.listen();

  // Set title for cmd window - for convenient of view
  process.title = 'System-service';
}
await bootstrap();
