import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateGrowUpRecordDto } from './create-grow-up-record.dto.js';

export class UpdateGrowUpRecordDto extends PartialType(CreateGrowUpRecordDto) {
  @ApiPropertyOptional({ example: 'grow-up-record-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
