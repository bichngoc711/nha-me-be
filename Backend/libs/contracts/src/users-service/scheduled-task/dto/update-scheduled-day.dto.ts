import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateScheduledDayDto } from './create-scheduled-day.dto.js';

export class UpdateScheduledDayDto extends PartialType(CreateScheduledDayDto) {
  @ApiPropertyOptional({ example: 'scheduled-day-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
