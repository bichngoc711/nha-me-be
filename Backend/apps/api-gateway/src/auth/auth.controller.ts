import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SignInDto } from '@app/contracts/users-service/auth/dto/sign-in.dto.js';
import { Public, TokenService } from '@nestjs/authentication';
import { SignUpDto } from '@app/contracts/users-service/auth/dto/sign-up.dto.js';
import { ConfirmSignUpDto } from '@app/contracts/users-service/auth/dto/confirm-sign-up.dto.js';
import { Can } from '@nestjs/authorization';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @Can.Anyone()
  @Post('sign-up')
  async signUp(@Body() signUpDto: SignUpDto) {
    const user = await this.authService.signUp(signUpDto);

    return user;
  }

  @Public()
  @Can.Anyone()
  @Post('sign-in')
  async signIn(@Body() signInDto: SignInDto) {
    const user = await this.authService.signIn(signInDto);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Register a new jwt token in memory when use signed in successfully
    return this.tokenService.issue(user.ID, {
      method: 'password',
      // `amr` goes into this access token and into every refreshed one.
      claims: { amr: ['pwd'] },
    });
  }

  @Public()
  @Can.Anyone()
  @Patch('sign-up')
  confirmSignUp(@Body() confirmSignUpDto: ConfirmSignUpDto) {
    return this.authService.confimSignUp(confirmSignUpDto);
  }

  @Public()
  @Can.Anyone()
  @Get('unverified-user/:email')
  getUnverifiedUser(@Param() email: string) {
    return this.authService.getUnverifiedUser(email);
  }

  @Public()
  @Can.Anyone()
  @Post('sign-up/:userID')
  resentSignUpOTP(@Param() userID: string) {
    this.authService.resentSignUpOTP(userID);
  }
}
