import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateMotherDiaryDto } from './create-mother-diary.dto.js';

export class UpdateMotherDiaryDto extends PartialType(CreateMotherDiaryDto) {
  @ApiPropertyOptional({ example: 'mother-diary-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
