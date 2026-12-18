import { PartialType } from '@nestjs/swagger';
import { CreateFamilyUserDto } from './create-family-user.dto.js';

export class GetOutOfFamilyDto extends PartialType(CreateFamilyUserDto) {}
