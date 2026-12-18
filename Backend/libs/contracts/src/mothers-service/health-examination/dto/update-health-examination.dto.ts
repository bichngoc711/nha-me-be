import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateHealthExaminationDto } from './create-health-examination.dto.js';

export class UpdateHealthExaminationDto extends PartialType(
  CreateHealthExaminationDto,
) {
  @ApiPropertyOptional({ example: 'health-examination-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
