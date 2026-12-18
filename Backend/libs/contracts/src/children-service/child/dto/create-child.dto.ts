import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';
import { BloodType, ChildGender } from '../child.enum.js';

export class CreateChildDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  nickName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  presentativeImageURL: string;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  birthDate: Date;

  @ApiProperty({ enum: ChildGender })
  @IsEnum(ChildGender)
  gender: ChildGender;

  @ApiProperty({ enum: BloodType })
  @IsEnum(BloodType)
  bloodType: BloodType;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  EDD: Date;

  @ApiProperty()
  @IsNumber()
  birthWeight: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userID: string;
}
