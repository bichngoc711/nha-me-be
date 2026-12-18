import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateSleepingRecordDto } from './create-sleeping-record.dto.js';

export class UpdateSleepingRecordDto extends PartialType(
  CreateSleepingRecordDto,
) {
  @ApiPropertyOptional({ example: 'sleeping-record-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
