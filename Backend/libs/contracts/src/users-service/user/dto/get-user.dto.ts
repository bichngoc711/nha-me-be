import { ApiProperty } from '@nestjs/swagger';
import {
  UserGender,
  BloodType,
  PhoneNumberStatus,
  EmailStatus,
  AccountStatus,
} from '../../users-service.enum.js';

export class GetUserDto {
  @ApiProperty()
  ID: string;

  @ApiProperty()
  publicName: string;

  @ApiProperty()
  privateName: string;

  @ApiProperty()
  presentativeImageURL: string;

  @ApiProperty()
  birthDate: Date;

  @ApiProperty()
  gender: UserGender;

  @ApiProperty()
  bloodType: BloodType;

  @ApiProperty()
  phoneNumber: number;

  @ApiProperty()
  email: string;

  @ApiProperty()
  phoneNumberStatus: PhoneNumberStatus;

  @ApiProperty()
  emailStatus: EmailStatus;

  @ApiProperty()
  accountStatus: AccountStatus;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
