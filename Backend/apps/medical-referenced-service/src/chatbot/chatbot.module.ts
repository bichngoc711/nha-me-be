import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VietNamMOHRecommendedInjection } from '../viet-nam-moh-recommended-injection/entities/VietNamMOH-recommended-injection.entity.js';
import { ChatbotController } from './chatbot.controller.js';
import { ChatbotService } from './chatbot.service.js';
import { KnowledgePassage, KnowledgePassageSchema } from './entities.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: KnowledgePassage.name, schema: KnowledgePassageSchema }]),
    TypeOrmModule.forFeature([VietNamMOHRecommendedInjection]),
  ],
  controllers: [ChatbotController],
  providers: [ChatbotService],
})
export class ChatbotModule {}
