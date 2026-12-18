import { Module } from '@nestjs/common';
import { MedicalReferencedServiceController } from './medical-referenced-service.controller.js';
import { MedicalReferencedServiceService } from './medical-referenced-service.service.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VietNamMohRecommendedInjectionModule } from './viet-nam-moh-recommended-injection/viet-nam-moh-recommended-injection.module.js';
import { WhoGrowthReferenceModule } from './who-growth-reference/who-growth-reference.module.js';
import { ChatbotModule } from './chatbot/chatbot.module.js';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath:
        './apps/medical-referenced-service/medical-referenced-service.env',
      isGlobal: true,
    }),
    // MongoDB: lưu tài liệu chatbot (knowledge_passages). Postgres vẫn dùng cho các entity còn lại.
    MongooseModule.forRoot(process.env.MONGODB_URI!, {
      dbName: process.env.MONGODB_DB,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: Number.parseInt(process.env.DATABASE_PORT!),
      username: process.env.DATABASE_USERNAME,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      autoLoadEntities: true,
      retryAttempts: Number.parseInt(process.env.DATABASE_RETRY_ATTEMPTS!),
      synchronize: Boolean(process.env.DATABASE_SYNCHRONIZE),
    }),
    VietNamMohRecommendedInjectionModule,
    WhoGrowthReferenceModule,
    ChatbotModule,
  ],
  controllers: [MedicalReferencedServiceController],
  providers: [MedicalReferencedServiceService],
})
export class MedicalReferencedServiceModule {}
