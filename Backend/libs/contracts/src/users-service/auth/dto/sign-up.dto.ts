import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { BloodType, UserGender } from '../../users-service.enum.js';
import { ApiProperty } from '@nestjs/swagger';

export class SignUpDto {
  @ApiProperty({ nullable: true })
  @IsString()
  @IsOptional()
  publicName: string;

  @ApiProperty({ nullable: true })
  @IsString()
  @IsOptional()
  privateName: string;

  @ApiProperty({ nullable: true })
  @IsString()
  @IsOptional()
  birthDate: Date;

  @ApiProperty({ nullable: true })
  @IsEnum(UserGender)
  @IsOptional()
  gender: UserGender;

  @ApiProperty({ nullable: true })
  @IsEnum(BloodType)
  @IsOptional()
  bloodType: BloodType;

  @ApiProperty({ nullable: true })
  @IsString()
  @IsOptional()
  phoneNumber: number;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}
