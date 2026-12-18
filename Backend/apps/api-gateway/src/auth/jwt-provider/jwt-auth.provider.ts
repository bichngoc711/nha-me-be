import { Inject, Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/user-service.patterns.js';
import { firstValueFrom } from 'rxjs';
import { USERS_SERVICE } from '../../users-service/constants.js';

@Injectable()
export class JwtAuth extends JwtBearerProvider<any> {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly userClient: ClientProxy,

    registry: AuthenticationRegistry,
  ) {
    super({ realm: 'store' });

    this.userClient = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: process.env.USER_SERVICE_HOST,
        port: Number.parseInt(process.env.USER_SERVICE_PORT!),
      },
    });

    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims) {
    if (!sub) return null;
    return firstValueFrom(
      this.userClient.send({ cmd: USER_SERVICE_PATTERNS.CHECK_USER_ROLE }, sub),
    );
  }
}