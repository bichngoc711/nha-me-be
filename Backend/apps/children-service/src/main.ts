import { NestFactory } from '@nestjs/core';
import { ChildrenServiceModule } from './children-service.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(ChildrenServiceModule);

  const TCP_PORT = Number.parseInt(process.env.SERVICE_TCP_PORT!);
  const HTTP_PORT = Number.parseInt(process.env.SERVICE_HTTP_PORT!);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: process.env.SERVICE_HOST,
      port: TCP_PORT,
    },
  });

  await app.startAllMicroservices();
  await app.listen(HTTP_PORT);

  console.log('Children service is running on port: ' + HTTP_PORT);

  // Set title for cmd window - for convenient of view
  process.title = 'Children service';
}

await bootstrap();
