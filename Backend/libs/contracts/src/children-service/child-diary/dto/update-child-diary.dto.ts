import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateChildDiaryDto } from './create-child-diary.dto.js';

export class UpdateChildDiaryDto extends PartialType(CreateChildDiaryDto) {
  @ApiPropertyOptional({ example: 'child-diary-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
