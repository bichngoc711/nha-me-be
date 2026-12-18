import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateVaccinationRecordDto } from './create-vaccination-record.dto.js';

export class UpdateVaccinationRecordDto extends PartialType(
  CreateVaccinationRecordDto,
) {
  @ApiPropertyOptional({ example: 'vaccination-record-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
