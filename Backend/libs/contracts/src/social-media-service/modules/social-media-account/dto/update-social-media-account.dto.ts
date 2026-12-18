import { PartialType } from '@nestjs/mapped-types';
import { CreateSocialMediaAccountDto } from './create-social-media-account.dto.js';

export class UpdateSocialMediaAccountDto extends PartialType(
  CreateSocialMediaAccountDto,
) {}
