import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { EatingType } from '../child-diary.enum.js';

export class CreateEatingRecordDto {
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ enum: EatingType })
  @IsEnum(EatingType)
  type: EatingType;

  @ApiProperty({ example: 'Ăn bữa sáng' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  startTime: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  endTime: Date;

  @ApiProperty({ example: 'child-diary-id' })
  @IsString()
  @IsNotEmpty()
  childDiaryID: string;
}
