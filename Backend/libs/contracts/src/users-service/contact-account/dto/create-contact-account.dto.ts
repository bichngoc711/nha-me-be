import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ContactAccountType } from '../../users-service.enum.js';

export class CreateContactAccountDto {
  @ApiProperty({ enum: ContactAccountType })
  @IsEnum(ContactAccountType)
  type: ContactAccountType;

  @ApiProperty({ example: 'Facebook' })
  @IsString()
  @IsNotEmpty()
  publicName: string;

  @ApiProperty({ example: 'user.name' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isPublic: boolean;

  @ApiProperty({ example: 'https://example.com/user.name' })
  @IsString()
  @IsNotEmpty()
  link: string;

  @ApiProperty({ example: 'user-id' })
  @IsString()
  @IsNotEmpty()
  userID: string;
}
