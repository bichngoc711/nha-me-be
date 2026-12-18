
import { Inject, Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { ClientProxy } from '@nestjs/microservices';
import { USERS_SERVICE } from '../users-service/constants.js';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/service.patterns.js';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class JwtAuth extends JwtBearerProvider<any> {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly userClient: ClientProxy,

    registry: AuthenticationRegistry,
  ) {
    // The key, issuer and audience come from the `accessToken` options.
    super({ realm: 'store' });
    // Adds this provider to the chain the guard runs for every request.
    registry.registerProvider(this, {order: 0});
  }

  // Called in every user's request
  // Called after the signature and claims checked out.
  // Returning null (the user was deleted) rejects the token.
  async validate({ sub }: JwtClaims) {
    return sub ? firstValueFrom(this.userClient.send({cmd: USER_SERVICE_PATTERNS.FIND_ONE_BY_ID}, sub)) : null;
  }
}
