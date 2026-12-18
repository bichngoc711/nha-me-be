import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateChildDto } from './create-child.dto.js';

export class UpdateChildDto extends PartialType(CreateChildDto) {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ID?: string;
}
