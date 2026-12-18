import {
  ValidationPipe,
  VERSION_NEUTRAL,
  VersioningType,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ApiGatewayModule } from './api-gateway.module.js';
import { HttpExceptionDto } from '@app/ultilities/global_dto/http-exception.dto.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(ApiGatewayModule);

  const HTTP_PORT = Number.parseInt(process.env.SERVICE_HTTP_PORT!);

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Mother and Baby Management API')
    .addGlobalResponse({
      status: 400,
      description: 'Bad request',
      type: HttpExceptionDto,
      example: {
        statusCode: 400,
        message: 'Bad request',
      },
    })
    .addGlobalResponse({
      status: 401,
      description: 'Unauthorized',
      type: HttpExceptionDto,
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    })
    .addGlobalResponse({
      status: 403,
      description: 'Forbidden',
      type: HttpExceptionDto,
      example: {
        statusCode: 403,
        message: 'Forbidden',
      },
    })
    .addGlobalResponse({
      status: 500,
      description: 'Internal server error',
      type: HttpExceptionDto,
      example: {
        statusCode: 500,
        message: 'Internal server error',
      },
    })
    .addBearerAuth()
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, documentFactory, {
    yamlDocumentUrl: 'api/yaml',
  });

  app.enableVersioning({
    type: VersioningType.HEADER,
    header: 'Api-version',
    defaultVersion: VERSION_NEUTRAL,
  });

  await app.listen(HTTP_PORT);

  console.log('API gateway is running on port: ' + HTTP_PORT);

  // Set title for cmd window - for convenient of view in development
  process.title = 'API gateway';
}

await bootstrap();
