import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';
import { CreateWhoGrowthReferenceDto } from './create-who-growth-reference.dto.js';

export class UpdateWhoGrowthReferenceDto extends PartialType(
  CreateWhoGrowthReferenceDto,
) {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsInt()
  @IsOptional()
  @Min(1)
  id?: number;
}
