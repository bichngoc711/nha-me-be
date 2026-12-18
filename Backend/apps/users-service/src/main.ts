import { NestFactory, Reflector } from '@nestjs/core';
import { UsersServiceModule } from './users-service.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import {
  ClassSerializerInterceptor,
} from '@nestjs/common';

async function bootstrap() {
  const TCP_PORT = Number.parseInt(process.env.SERVICE_TCP_PORT!);
  const HTTP_PORT = Number.parseInt(process.env.SERVICE_HTTP_PORT!);

  const app = await NestFactory.create(UsersServiceModule);

  // Apply @Exclude in model database
  app.useGlobalInterceptors(
    // new StandardSchemaSerializerInterceptor(app.get(Reflector)),
    new ClassSerializerInterceptor(app.get(Reflector)),
  );

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: process.env.SERVICE_HOST,
      port: TCP_PORT,
    },
  });

  await app.startAllMicroservices();
  await app.listen(HTTP_PORT);

  console.log('Users service is running on port: ' + HTTP_PORT);
  console.log('Microservice is running on port: ' + TCP_PORT);

  // Set title for cmd window - for convenient of view
  process.title = 'Users service';
}

await bootstrap();
