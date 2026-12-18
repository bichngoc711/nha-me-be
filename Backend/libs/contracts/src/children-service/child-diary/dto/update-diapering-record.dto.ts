import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateDiaperingRecordDto } from './create-diapering-record.dto.js';

export class UpdateDiaperingRecordDto extends PartialType(
  CreateDiaperingRecordDto,
) {
  @ApiPropertyOptional({ example: 'diapering-record-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
