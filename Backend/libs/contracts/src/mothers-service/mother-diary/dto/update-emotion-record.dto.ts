import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateEmotionRecordDto } from './create-emotion-record.dto.js';

export class UpdateEmotionRecordDto extends PartialType(
  CreateEmotionRecordDto,
) {
  @ApiPropertyOptional({ example: 'emotion-record-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
