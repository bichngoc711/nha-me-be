import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateDailyMomentDto } from './create-daily-moment.dto.js';

export class UpdateDailyMomentDto extends PartialType(CreateDailyMomentDto) {
  @ApiPropertyOptional({ example: 'daily-moment-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
