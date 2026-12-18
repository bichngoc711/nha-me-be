import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateScheduledDayDto {
  @ApiProperty({ type: String, format: 'date' })
  @IsDateString()
  date: Date;

  @ApiProperty({ example: 'user-id' })
  @IsString()
  @IsNotEmpty()
  userID: string;
}
