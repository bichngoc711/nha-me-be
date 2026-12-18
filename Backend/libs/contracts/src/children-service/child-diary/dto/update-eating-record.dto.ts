import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateEatingRecordDto } from './create-eating-record.dto.js';

export class UpdateEatingRecordDto extends PartialType(CreateEatingRecordDto) {
  @ApiPropertyOptional({ example: 'eating-record-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
