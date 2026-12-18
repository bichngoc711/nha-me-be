import { ApiProperty } from '@nestjs/swagger';
import { BloodType, UserGender } from '../../users-service.enum.js';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  privateName: string;

  @ApiProperty({ type: String, format: 'date' })
  @IsDateString()
  birthDate: Date;

  @ApiProperty({ enum: UserGender, required: false })
  @IsEnum(UserGender)
  @IsOptional()
  gender: UserGender;

  @ApiProperty({ enum: BloodType, required: false })
  @IsEnum(BloodType)
  @IsOptional()
  bloodType: BloodType;
}
