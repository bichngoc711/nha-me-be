import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MEDICAL_REFERENCED_SERVICE_PATTERNS } from '@app/contracts/medical-referenced-service/service.patterns.js';
import { ChatbotService } from './chatbot.service.js';

@Controller()
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @MessagePattern({ cmd: MEDICAL_REFERENCED_SERVICE_PATTERNS.ASK_CHATBOT })
  ask(@Payload() payload: { question: string; ageMonths?: number }) {
    return this.chatbotService.ask(payload);
  }
}
