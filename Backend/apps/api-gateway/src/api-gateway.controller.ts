import { Controller, Get } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service.js';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CanPolicy } from './auth/policy/can.policy.js';

@Controller()
export class ApiGatewayController {
  constructor(private readonly apiGatewayService: ApiGatewayService) {}

  @Get('health')
  @Can.Anyone()
  @Public()
  getHello() {
    return this.apiGatewayService.checkHealth();
  }

  @Get('check-authorize')
  @Can(CanPolicy, 'isUser')
  checkAuth() {
    return this.apiGatewayService.checkAuthorize();
  }
}
