import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateApplicationVersionDto } from './create-application-version.dto.js';

export class UpdateApplicationVersionDto extends PartialType(
  CreateApplicationVersionDto,
) {
  @ApiPropertyOptional({ example: 'version-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
