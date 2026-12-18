import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersServiceService implements OnModuleInit {
  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {}

  checkHealth() {
    return 'ok';
  }
}
