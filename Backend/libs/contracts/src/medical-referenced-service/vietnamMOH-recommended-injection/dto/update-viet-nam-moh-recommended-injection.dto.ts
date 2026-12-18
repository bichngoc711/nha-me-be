import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';
import { CreateVietNamMohRecommendedInjectionDto } from './create-viet-nam-moh-recommended-injection.dto.js';

export class UpdateVietNamMohRecommendedInjectionDto extends PartialType(
  CreateVietNamMohRecommendedInjectionDto,
) {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsInt()
  @IsOptional()
  @Min(1)
  id?: number;
}
