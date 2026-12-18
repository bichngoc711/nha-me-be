import { Injectable, Inject, ConflictException } from '@nestjs/common';
import { USERS_SERVICE } from '../users-service/constants.js';
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/service.patterns.js';
import { firstValueFrom } from 'rxjs';
import { ConfirmSignUpDto } from '@app/contracts/users-service/auth/dto/confirm-sign-up.dto.js';
import { SignInDto } from '@app/contracts/users-service/auth/dto/sign-in.dto.js';
import { SignUpDto } from '@app/contracts/users-service/auth/dto/sign-up.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USERS_SERVICE)
    private userClient: ClientProxy,
  ) {
    this.userClient = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: process.env.USER_SERVICE_HOST,
        port: Number.parseInt(process.env.USER_SERVICE_PORT!),
      },
    });
  }

  async signUp(signUpDto: SignUpDto): Promise<any> {
    if (
      await firstValueFrom(
        this.userClient.send(
          { cmd: USER_SERVICE_PATTERNS.FIND_ONE_BY_EMAIL },
          signUpDto.email,
        ),
      )
    ) {
      throw new ConflictException('Email already registered');
    }

    return firstValueFrom(
      this.userClient.send({ cmd: USER_SERVICE_PATTERNS.SIGN_UP }, signUpDto),
    );
  }

  async confimSignUp(confirmSignUpDto: ConfirmSignUpDto) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.CONFIRM_SIGN_UP_WITH_EMAIL },
        confirmSignUpDto,
      ),
    );
  }

  resentSignUpOTP(userID: string) {
    return this.userClient.send(
      { cmd: USER_SERVICE_PATTERNS.RESENT_SIGN_UP_OTP },
      userID,
    );
  }

  /** The user, or `null` when the email or the password is wrong. */
  async signIn(signInDto: SignInDto): Promise<any> {
    const found = await firstValueFrom(
      this.userClient.send({ cmd: USER_SERVICE_PATTERNS.SIGN_IN }, signInDto),
    );

    return found;
  }

  async getUnverifiedUser(email: string) {
    return await firstValueFrom(
      this.userClient.send(
        { cmd: USER_SERVICE_PATTERNS.GET_UNVERIFIED_USER },
        email,
      ),
    );
  }
}
