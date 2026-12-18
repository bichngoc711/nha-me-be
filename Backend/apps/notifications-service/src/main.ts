import { NestFactory } from '@nestjs/core';
import { NotificationsServiceModule } from './notifications-service.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const TCP_PORT = Number.parseInt(process.env.SERVICE_TCP_PORT!);
  const HTTP_PORT = Number.parseInt(process.env.SERVICE_HTTP_PORT!);

  const app = await NestFactory.create(NotificationsServiceModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: process.env.SERVICE_HOST,
      port: TCP_PORT,
    },
  });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [
        `amqp://${process.env.RABBIT_MQ_HOST}:${process.env.RABBIT_MQ_PORT}`,
      ],
      queue: 'Injection notify',
      noAck: false,
      queueOptions: {
        durable: true,
      },
    },
  });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [
        `amqp://${process.env.RABBIT_MQ_HOST}:${process.env.RABBIT_MQ_PORT}`,
      ],
      queue: 'Health examination notify',
      noAck: false,
      queueOptions: {
        durable: true,
      },
    },
  });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [
        `amqp://${process.env.RABBIT_MQ_HOST}:${process.env.RABBIT_MQ_PORT}`,
      ],
      queue: 'Scheduled task notify',
      noAck: false,
      queueOptions: {
        durable: true,
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(HTTP_PORT);

  console.log('Notifications service is running on port: ' + HTTP_PORT);

  // Set title for cmd window - for convenient of view
  process.title = 'Notifications service';
}

await bootstrap();
