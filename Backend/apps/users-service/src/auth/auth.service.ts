import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity.js';
import { DataSource, MoreThanOrEqual, Repository } from 'typeorm';
import { SignUpDto } from '@app/contracts/users-service/auth/dto/sign-up.dto.js';
import { PasswordHasher } from '@nestjs/authentication';
import { getDataFromDTO } from '@app/ultilities/functions/getDataFromDTO.js';
import {
  AccountStatus,
  RoleType,
} from '@app/contracts/users-service/users-service.enum.js';
import { SignInDto } from '@app/contracts/users-service/auth/dto/sign-in.dto.js';
import { OTP, OTP_Type } from './entities/OTP.entity.js';
import { Mailer } from '@nestjs/mail';
import { ConfirmSignUpDto } from '@app/contracts/users-service/auth/dto/confirm-sign-up.dto.js';
import { ChangePasswordWithOTPDto } from '@app/contracts/users-service/auth/dto/change-password-with-OTP.dto.js';
import { UserRole } from '../user/entities/user-role.entity.js';
import { Role } from '../user/entities/role.entity.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(OTP)
    private readonly otpRepository: Repository<OTP>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    private readonly passwordHasher: PasswordHasher,

    private readonly dataSource: DataSource,

    private readonly mailer: Mailer,
  ) {}

  async signUp(signUpDto: SignUpDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = new User();

      getDataFromDTO(user, signUpDto);
      user.password = await this.passwordHasher.hash(signUpDto.password);
      user.accountStatus = AccountStatus.ON_VERIFYING;

      const savedUser = await queryRunner.manager.save(user);

      // Create otp code
      const otp = new OTP();

      // Set expired time
      const expiredAt = new Date();
      expiredAt.setMinutes(expiredAt.getMinutes() + 15);
      otp!.expiredAt = expiredAt;

      const code = this.createRandomOTP();

      otp.userID = savedUser.ID;
      otp.code = code;
      otp.type = OTP_Type.REGISTRATION;

      await queryRunner.manager.save(otp);

      await this.sendRegistrationEmail(user.email, code);

      await queryRunner.commitTransaction();

      return savedUser;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();

      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async confimSignUpWithEmail(confirmSignUpDto: ConfirmSignUpDto) {
    const otp = await this.otpRepository.findOneBy({
      userID: confirmSignUpDto.userID,
      type: OTP_Type.REGISTRATION,
      // Chỉ lấy code chưa hết hạn
      expiredAt: MoreThanOrEqual(new Date()),
    });
    if (otp!.code === confirmSignUpDto.code) {
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // Tạo user
        const user = await this.userRepository.findOneBy({
          ID: confirmSignUpDto.userID,
        });
        user!.accountStatus = AccountStatus.ON_WORKING;
        const savedUser = await queryRunner.manager.save(user);
        await queryRunner.manager.remove(otp);

        // Tạo user role
        const userRole = new UserRole();
        userRole.userID = savedUser!.ID;
        const role = await this.roleRepository.findOneBy({
          role: RoleType.USER,
        });
        userRole.roleID = role!.ID;
        await queryRunner.manager.save(userRole);

        await queryRunner.commitTransaction();

        return savedUser;
      } catch (error) {
        console.log(error);
        await queryRunner.rollbackTransaction();
        throw new InternalServerErrorException();
      } finally {
        await queryRunner.release();
      }
    } else {
      throw new ConflictException();
    }
  }

  async resentSignUpOTP(userID: string) {
    let otp = await this.otpRepository.findOneBy({
      userID: userID,
      type: OTP_Type.REGISTRATION,
    });
    if (otp == null) {
      otp = new OTP();
    }

    const newCode = this.createRandomOTP();
    otp.code = newCode;

    // Set expired time
    const expiredAt = new Date();
    expiredAt.setMinutes(expiredAt.getMinutes() + 15);
    otp!.expiredAt = expiredAt;

    await this.otpRepository.save(otp);

    const user = await this.userRepository.findOneBy({ ID: userID });

    await this.sendRegistrationEmail(user!.email, newCode);

    return 'OK';
  }

  async signIn(signInDto: SignInDto) {
    if (signInDto.username.includes('@')) {
      const user = await this.userRepository.findOneBy({
        email: signInDto.username,
      });

      if (
        await this.passwordHasher.verify(signInDto.password, user?.password)
      ) {
        return user;
      } else {
        return null;
      }
    } else {
      const user = await this.userRepository.findOneBy({
        phoneNumber: Number(signInDto.username),
      });

      if (
        await this.passwordHasher.verify(signInDto.password, user?.password)
      ) {
        return user;
      } else {
        return null;
      }
    }
  }

  async getChangePasswordOTP(userID: string) {
    const user = await this.userRepository.findOneBy({ ID: userID });

    if (user) {
      // Tao otp
      const code = this.createRandomOTP();
      const otp = new OTP();

      otp.userID = userID;
      otp.code = code;
      otp.type = OTP_Type.RESET_PASSWORD;

      // Set expired time
      const expiredAt = new Date();
      expiredAt.setMinutes(expiredAt.getMinutes() + 15);
      otp.expiredAt = expiredAt;

      await this.sendRegistrationEmail(user!.email, code);

      await this.otpRepository.save(otp);

      return 'OK';
    } else {
      throw new NotFoundException('Not found user ID');
    }
  }

  async changePasswordWithOTP(
    userID: string,
    changePasswordWithOTPDto: ChangePasswordWithOTPDto,
  ) {
    const user = await this.userRepository.findOneBy({ ID: userID });

    if (!user) {
      const otp = await this.otpRepository.findOneBy({
        userID: userID,
        type: OTP_Type.RESET_PASSWORD,
        expiredAt: MoreThanOrEqual(new Date()),
      });
      if (otp!.code === changePasswordWithOTPDto.OTP) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
          user!.password = await this.passwordHasher.hash(
            changePasswordWithOTPDto.password,
          );
          await queryRunner.manager.save(user);

          await queryRunner.manager.remove(otp);

          await queryRunner.commitTransaction();
          return 'OK';
        } catch (error) {
          console.log(error);
          await queryRunner.rollbackTransaction();
          throw new InternalServerErrorException();
        } finally {
          await queryRunner.release();
        }
      } else {
        throw new ConflictException('Wrong otp');
      }
    } else {
      throw new NotFoundException('Not found user');
    }
  }

  async findOneByEmail(email: string) {
    const result = await this.userRepository.findOne({
      where: { email },
      select: { ID: true, email: true },
    });

    return result;
  }

  async findOneById(userID: string) {
    const result = await this.userRepository.findOneBy({ ID: userID });

    return result;
  }

  getUnverifiedUser(email: string) {
    return this.userRepository.findOneBy({
      email: email,
      accountStatus: AccountStatus.ON_VERIFYING,
    });
  }

  createRandomOTP() {
    const array = new Uint32Array(6);
    crypto.getRandomValues(array);
    let code = '';

    for (let i = 0; i < 6; i++) {
      code += array[i] % 10;
    }

    return code;
  }

  async sendRegistrationEmail(email: string, code: string) {
    await this.mailer.send({
      subject: 'Verify signing up',
      to: email,
      template: 'verify-email',
      context: { code },
    });
  }

  async sendChangePasswordOTP(email: string, code: string) {
    await this.mailer.send({
      subject: 'Change password OTP',
      to: email,
      template: 'password-reset',
      context: { code },
    });
  }
}
