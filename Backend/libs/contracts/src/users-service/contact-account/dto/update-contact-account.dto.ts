import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateContactAccountDto } from './create-contact-account.dto.js';

export class UpdateContactAccountDto extends PartialType(
  CreateContactAccountDto,
) {
  @ApiPropertyOptional({ example: 'contact-account-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
