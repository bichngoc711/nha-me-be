import { Controller } from '@nestjs/common';
import {
  Public,
  // SignInService
} from '@nestjs/authentication';
import { SignInDto } from '@app/contracts/users-service/auth/dto/sign-in.dto.js';
import { SignUpDto } from '@app/contracts/users-service/auth/dto/sign-up.dto.js';
import { USER_SERVICE_PATTERNS } from '@app/contracts/users-service/user-service.patterns.js';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service.js';
import { ConfirmSignUpDto } from '@app/contracts/users-service/auth/dto/confirm-sign-up.dto.js';
import { ChangePasswordWithOTPDto } from '@app/contracts/users-service/auth/dto/change-password-with-OTP.dto.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    // private readonly signInService: SignInService,
  ) {}

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.SIGN_UP })
  signUp(@Payload() signUpDto: SignUpDto) {
    return this.authService.signUp(signUpDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CONFIRM_SIGN_UP_WITH_EMAIL })
  async confimSignUpWithEmail(@Payload() confirmSignUpDto: ConfirmSignUpDto) {
    return this.authService.confimSignUpWithEmail(confirmSignUpDto);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.RESENT_SIGN_UP_OTP })
  async resentSignUpOTP(userID: string) {
    return this.authService.resentSignUpOTP(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.SIGN_IN })
  async signIn(signInDto: SignInDto) {
    return this.authService.signIn(signInDto);
  }

  // Gửi otp reset password
  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_CHANGE_PASSWORD_OTP })
  async getChangePasswordOTP(@Payload() userID: string) {
    return this.authService.getChangePasswordOTP(userID);
  }

  // Reset password với otp
  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.CHANGE_PASSWORD_WITH_OTP })
  async changePasswordWithOTP(
    @Payload()
    {
      userID,
      changePasswordWithOTPDto,
    }: {
      userID: string;
      changePasswordWithOTPDto: ChangePasswordWithOTPDto;
    },
  ) {
    return this.authService.changePasswordWithOTP(
      userID,
      changePasswordWithOTPDto,
    );
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.FIND_ONE_BY_EMAIL })
  async findOneByEmail(@Payload() email: string) {
    return this.authService.findOneByEmail(email);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.FIND_ONE_BY_ID })
  findOneById(@Payload() userID: string) {
    return this.authService.findOneById(userID);
  }

  @MessagePattern({ cmd: USER_SERVICE_PATTERNS.GET_UNVERIFIED_USER })
  getUnverifiedUser(@Payload() email: string) {
    return this.authService.getUnverifiedUser(email);
  }
}
