import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateSleepingRecordDto {
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ example: 'Ngủ trưa' })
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
